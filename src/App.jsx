import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EditarPerfil from './pages/EditarPerfil';
import FormacionAcademica from './pages/FormacionAcademica';
import FormacionExtraordinaria from './pages/FormacionExtraordinaria';
import ExperienciaLaboral from './pages/ExperienciaLaboral';
import ProyectosPracticas from './pages/ProyectosPracticas';
import Habilidades from './pages/Habilidades';
import VistaPreviaCV from './pages/VistaPreviaCV';
import DrawerMenu from './components/DrawerMenu';
import { supabase } from './lib/supabase';
import {
  obtenerPerfil,
  obtenerTodasEvidencias,
  crearEvidencia,
  actualizarEvidencia,
  eliminarEvidencia,
  cerrarSesion,
} from './services/portalService';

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

export default function App() {
  const [verificandoSesion, setVerificandoSesion] = useState(true);
  const [recuperandoContrasena, setRecuperandoContrasena] = useState(esUrlRecuperacion);
  const [vista, setVista] = useState('dashboard');
  const [vistaAnterior, setVistaAnterior] = useState('dashboard');
  const [drawerAbierto, setDrawerAbierto] = useState(false);
  const [usuario, setUsuario] = useState(null);
  const [perfil, setPerfil] = useState(PERFIL_VACIO);
  const [evidencias, setEvidencias] = useState([]);
  const [errorCarga, setErrorCarga] = useState('');

  const cargarDatosUsuario = async (user) => {
    setErrorCarga('');
    try {
      const [perfilDb, evidenciasDb] = await Promise.all([
        obtenerPerfil(user.id),
        obtenerTodasEvidencias(user.id),
      ]);

      if (perfilDb) {
        setPerfil({ ...perfilDb, correo: user.email || perfilDb.correo || '' });
      } else {
        setPerfil({
          ...PERFIL_VACIO,
          nombre_completo: user.user_metadata?.nombre_completo || '',
          correo: user.email || '',
        });
      }
      setEvidencias(evidenciasDb || []);
    } catch (err) {
      console.error('Error cargando datos de la cuenta:', err);
      setErrorCarga('No se pudieron sincronizar tus datos. Verifica tu conexión a internet.');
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
    try {
      await cerrarSesion();
    } catch (err) {
      console.error('Error al cerrar sesión en servidor:', err);
    } finally {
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
  };

  const handleEliminar = async (id) => {
    if (!usuario) return;
    const objetivo = evidencias.find((item) => item.id === id);
    await eliminarEvidencia(usuario.id, id, objetivo?.archivo_url || '');
    setEvidencias((prev) => prev.filter((item) => item.id !== id));
  };

  const filtrarSeccion = (sec) => evidencias.filter((e) => e.seccion === sec);

  return (
    <div className="print-reset min-h-screen bg-white sm:bg-zinc-900 flex items-center justify-center sm:p-4">
      <div className="print-reset w-full sm:max-w-[390px] min-h-screen sm:min-h-0 sm:h-[780px] bg-white sm:rounded-[32px] sm:shadow-2xl overflow-hidden relative sm:border sm:border-zinc-200 flex flex-col">
        {verificandoSesion ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-[#FAFAFA] text-slate-500 gap-3">
            <div className="w-8 h-8 border-2 border-[#236B63] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-medium">Verificando sesión...</p>
          </div>
        ) : !usuario || recuperandoContrasena ? (
          <Login
            modoRecuperacion={recuperandoContrasena}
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
                onSaved={(nuevoPerfil) =>
                  setPerfil({
                    ...nuevoPerfil,
                    correo: nuevoPerfil.correo || usuario.email || '',
                    actualizado_en: new Date().toISOString(),
                  })
                }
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
              <VistaPreviaCV
                perfil={perfil}
                evidencias={evidencias}
                onBack={() => setVista(vistaAnterior)}
              />
            )}

            <DrawerMenu
              abierto={drawerAbierto}
              perfil={perfil}
              vistaActiva={vista}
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