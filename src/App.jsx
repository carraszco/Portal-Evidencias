import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { CheckCircle2 } from 'lucide-react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EditarPerfil from './pages/EditarPerfil';
import FormacionAcademica from './pages/FormacionAcademica';
import FormacionExtraordinaria from './pages/FormacionExtraordinaria';
import ExperienciaLaboral from './pages/ExperienciaLaboral';
import ProyectosPracticas from './pages/ProyectosPracticas';
import Habilidades from './pages/Habilidades';
import DrawerMenu from './components/DrawerMenu';
import { useTema } from './hooks/useTema';
import { supabase } from './lib/supabase';
import {
  obtenerPerfil,
  obtenerTodasEvidencias,
  crearEvidencia,
  actualizarEvidencia,
  eliminarEvidencia,
  cerrarSesion,
} from './services/portalService';

const VistaPreviaCV = lazy(() => import('./pages/VistaPreviaCV'));

const PERFIL_VACIO = {
  nombre_completo: '',
  telefono: '',
  ubicacion: '',
  github: '',
  linkedin: '',
  resumen: '',
  correo: '',
  avatar_url: '',
  organizaciones: [],
  actualizado_en: null,
};

const esUrlRecuperacion = () => {
  const hash = window.location.hash || '';
  const search = window.location.search || '';
  return hash.includes('type=recovery') || search.includes('type=recovery');
};

const claveCacheUsuario = (userId) => `portal_evidencias_cache_v1_${userId}`;

const leerCacheUsuario = (userId) => {
  try {
    const raw = localStorage.getItem(claveCacheUsuario(userId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const guardarCacheUsuario = (userId, perfilData, evidenciasData) => {
  try {
    localStorage.setItem(
      claveCacheUsuario(userId),
      JSON.stringify({
        perfil: perfilData,
        evidencias: evidenciasData,
        guardadoEn: new Date().toISOString(),
      })
    );
  } catch {
    // Ignorar si el almacenamiento local está lleno o restringido
  }
};

const limpiarCacheUsuario = (userId) => {
  if (!userId) return;
  try {
    localStorage.removeItem(claveCacheUsuario(userId));
  } catch {
    // Ignorar errores de almacenamiento
  }
};

export default function App() {
  const { tema, alternarTema } = useTema();
  const [verificandoSesion, setVerificandoSesion] = useState(true);
  const [recuperandoContrasena, setRecuperandoContrasena] = useState(esUrlRecuperacion);
  const [vista, setVista] = useState('dashboard');
  const [vistaAnterior, setVistaAnterior] = useState('dashboard');
  const [drawerAbierto, setDrawerAbierto] = useState(false);
  const [usuario, setUsuario] = useState(null);
  const [perfil, setPerfil] = useState(PERFIL_VACIO);
  const [evidencias, setEvidencias] = useState([]);
  const [errorCarga, setErrorCarga] = useState('');
  const [toast, setToast] = useState('');

  const navStateRef = useRef({ drawerAbierto, vista, vistaAnterior });
  useEffect(() => {
    navStateRef.current = { drawerAbierto, vista, vistaAnterior };
  }, [drawerAbierto, vista, vistaAnterior]);

  const mostrarToast = (texto) => {
    setToast(texto);
  };

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Sincroniza automáticamente la copia local cuando cambian perfil o evidencias
  useEffect(() => {
    if (!usuario?.id) return;
    guardarCacheUsuario(usuario.id, perfil, evidencias);
  }, [usuario?.id, perfil, evidencias]);

  // Manejo del botón / gesto Atrás nativo en Android
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;

    const listenerPromise = CapApp.addListener('backButton', () => {
      const actual = navStateRef.current;
      if (actual.drawerAbierto) {
        setDrawerAbierto(false);
        return;
      }
      if (actual.vista === 'editar-perfil' || actual.vista === 'imprimir-cv') {
        setVista(actual.vistaAnterior || 'dashboard');
        return;
      }
      if (actual.vista !== 'dashboard') {
        setVista('dashboard');
        return;
      }
      CapApp.exitApp();
    });

    return () => {
      listenerPromise.then((handle) => handle.remove());
    };
  }, []);

  const cargarDatosUsuario = async (user) => {
    setErrorCarga('');
    const cache = leerCacheUsuario(user.id);

    if (cache) {
      if (cache.perfil) {
        setPerfil({ ...cache.perfil, correo: user.email || cache.perfil.correo || '' });
      }
      if (Array.isArray(cache.evidencias)) {
        setEvidencias(cache.evidencias);
      }
    }

    try {
      const [perfilDb, evidenciasDb] = await Promise.all([
        obtenerPerfil(user.id),
        obtenerTodasEvidencias(user.id),
      ]);

      const perfilFinal = perfilDb
        ? { ...perfilDb, correo: user.email || perfilDb.correo || '' }
        : {
            ...PERFIL_VACIO,
            nombre_completo: user.user_metadata?.nombre_completo || '',
            correo: user.email || '',
          };
      const evidenciasFinales = evidenciasDb || [];

      setPerfil(perfilFinal);
      setEvidencias(evidenciasFinales);
      guardarCacheUsuario(user.id, perfilFinal, evidenciasFinales);
    } catch (err) {
      console.error('Error cargando datos de la cuenta:', err);
      setErrorCarga(
        cache
          ? 'Sin conexión: mostrando la última copia sincronizada.'
          : 'No se pudieron sincronizar tus datos. Verifica tu conexión a internet.'
      );
    } finally {
      setUsuario(user);
    }
  };

  useEffect(() => {
    if (!supabase) {
      setVerificandoSesion(false);
      return;
    }

    const modoRecovery = esUrlRecuperacion();

    supabase.auth
      .getSession()
      .then(async ({ data: { session } }) => {
        if (session?.user && !modoRecovery) {
          await cargarDatosUsuario(session.user);
        }
      })
      .catch((err) => {
        console.error('Error verificando sesión:', err);
      })
      .finally(() => {
        setVerificandoSesion(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setRecuperandoContrasena(true);
        setVerificandoSesion(false);
      } else if (event === 'USER_UPDATED' && session?.user) {
        setUsuario(session.user);
      } else if (event === 'SIGNED_OUT') {
        setUsuario(null);
        setPerfil(PERFIL_VACIO);
        setEvidencias([]);
        setErrorCarga('');
        setRecuperandoContrasena(false);
        setDrawerAbierto(false);
        setVista('dashboard');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const navegarA = (nuevaVista) => {
    setDrawerAbierto(false);
    if (vista !== 'editar-perfil' && vista !== 'imprimir-cv') {
      setVistaAnterior(vista);
    }
    setVista(nuevaVista);
  };

  const handleCerrarSesion = async () => {
    const userIdActual = usuario?.id;
    try {
      await cerrarSesion();
    } catch (err) {
      console.error('Error al cerrar sesión en servidor:', err);
    } finally {
      limpiarCacheUsuario(userIdActual);
      setUsuario(null);
      setPerfil(PERFIL_VACIO);
      setEvidencias([]);
      setErrorCarga('');
      setRecuperandoContrasena(false);
      setDrawerAbierto(false);
      setVista('dashboard');
    }
  };

  const handleAgregar = async (datos, archivo = null) => {
    if (!usuario) return;
    const creada = await crearEvidencia(usuario.id, datos, archivo);
    setEvidencias((prev) => [creada, ...prev]);
    mostrarToast('Registro guardado');
  };

  const handleEditar = async (id, datos, archivo = null) => {
    if (!usuario) return;
    const objetivo = evidencias.find((item) => item.id === id);
    const actualizada = await actualizarEvidencia(
      usuario.id,
      id,
      datos,
      archivo,
      objetivo?.archivo_url || ''
    );
    setEvidencias((prev) =>
      prev.map((item) => (item.id === id ? actualizada : item))
    );
    mostrarToast('Registro actualizado');
  };

  const handleEliminar = async (id) => {
    if (!usuario) return;
    const objetivo = evidencias.find((item) => item.id === id);
    await eliminarEvidencia(usuario.id, id, objetivo?.archivo_url || '');
    setEvidencias((prev) => prev.filter((item) => item.id !== id));
    mostrarToast('Registro eliminado');
  };

  const filtrarSeccion = (sec) => evidencias.filter((e) => e.seccion === sec);

  return (
    <div className="print-reset min-h-screen bg-white sm:bg-zinc-900 flex items-center justify-center sm:p-4">
      <div className="print-reset w-full sm:max-w-[390px] min-h-screen sm:min-h-0 sm:h-[780px] bg-white sm:rounded-[32px] sm:shadow-2xl overflow-hidden relative sm:border sm:border-zinc-200 flex flex-col">
        {toast && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[60] bg-slate-900 text-white text-xs font-medium px-3.5 py-2 rounded-full shadow-lg flex items-center gap-1.5 pointer-events-none">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {verificandoSesion ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-[#FAFAFA] text-slate-500 gap-3">
            <div className="w-8 h-8 border-2 border-blue-700 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-medium">Verificando sesión...</p>
          </div>
        ) : !usuario || recuperandoContrasena ? (
          <Login
            modoRecuperacion={recuperandoContrasena}
            tema={tema}
            onAlternarTema={alternarTema}
            onSuccess={async (user) => {
              setVerificandoSesion(true);
              setRecuperandoContrasena(false);
              await cargarDatosUsuario(user);
              setVista('dashboard');
              setVerificandoSesion(false);
            }}
          />
        ) : (
          <>
            {errorCarga && (
              <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 flex items-center justify-between gap-2 text-[11px] text-amber-800 shrink-0">
                <span>{errorCarga}</span>
                <button
                  type="button"
                  onClick={() => cargarDatosUsuario(usuario)}
                  className="font-bold underline shrink-0 cursor-pointer"
                >
                  Reintentar
                </button>
              </div>
            )}

            {vista === 'dashboard' && (
              <Dashboard
                perfil={perfil}
                evidencias={evidencias}
                onOpenDrawer={() => setDrawerAbierto(true)}
                onNavigate={navegarA}
              />
            )}

            {vista === 'editar-perfil' && (
              <EditarPerfil
                userId={usuario.id}
                perfilInicial={{ ...perfil, correo: usuario.email }}
                onBack={() => setVista(vistaAnterior)}
                onSaved={(nuevoPerfil) => {
                  setPerfil({
                    ...nuevoPerfil,
                    correo: nuevoPerfil.correo || usuario.email || '',
                    actualizado_en: new Date().toISOString(),
                  });
                  mostrarToast('Perfil actualizado');
                }}
              />
            )}

            {vista === 'academica' && (
              <FormacionAcademica
                registros={filtrarSeccion('academica')}
                onBack={() => setVista('dashboard')}
                onOpenDrawer={() => setDrawerAbierto(true)}
                onAgregar={handleAgregar}
                onEditar={handleEditar}
                onEliminar={handleEliminar}
              />
            )}

            {vista === 'extraordinaria' && (
              <FormacionExtraordinaria
                evidencias={filtrarSeccion('extraordinaria')}
                onBack={() => setVista('dashboard')}
                onOpenDrawer={() => setDrawerAbierto(true)}
                onAgregarEvidencia={handleAgregar}
                onEditarEvidencia={handleEditar}
                onEliminarEvidencia={handleEliminar}
              />
            )}

            {vista === 'laboral' && (
              <ExperienciaLaboral
                experiencias={filtrarSeccion('laboral')}
                onBack={() => setVista('dashboard')}
                onOpenDrawer={() => setDrawerAbierto(true)}
                onAgregar={handleAgregar}
                onEditar={handleEditar}
                onEliminar={handleEliminar}
              />
            )}

            {vista === 'proyectos' && (
              <ProyectosPracticas
                proyectos={filtrarSeccion('proyectos')}
                onBack={() => setVista('dashboard')}
                onOpenDrawer={() => setDrawerAbierto(true)}
                onAgregar={handleAgregar}
                onEditar={handleEditar}
                onEliminar={handleEliminar}
              />
            )}

            {vista === 'habilidades' && (
              <Habilidades
                habilidades={filtrarSeccion('habilidades')}
                onBack={() => setVista('dashboard')}
                onOpenDrawer={() => setDrawerAbierto(true)}
                onAgregar={handleAgregar}
                onEditar={handleEditar}
                onEliminar={handleEliminar}
              />
            )}

            {vista === 'imprimir-cv' && (
              <Suspense
                fallback={
                  <div className="flex-1 flex flex-col items-center justify-center bg-[#F8FAFC] text-slate-500 gap-2">
                    <div className="w-7 h-7 border-2 border-blue-700 border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs font-medium">Preparando vista previa del CV...</p>
                  </div>
                }
              >
                <VistaPreviaCV
                  perfil={perfil}
                  evidencias={evidencias}
                  onBack={() => setVista(vistaAnterior)}
                />
              </Suspense>
            )}

            <DrawerMenu
              abierto={drawerAbierto}
              perfil={perfil}
              vistaActiva={vista}
              tema={tema}
              onAlternarTema={alternarTema}
              onClose={() => setDrawerAbierto(false)}
              onNavigate={navegarA}
              onLogout={handleCerrarSesion}
            />
          </>
        )}
      </div>
    </div>
  );
}