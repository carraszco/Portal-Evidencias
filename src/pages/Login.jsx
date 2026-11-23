import { useState, useEffect } from 'react';
import {
  Sparkles,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import {
  iniciarSesion,
  registrarUsuario,
  solicitarRecuperacionContrasena,
  actualizarContrasena,
} from '../services/portalService';

export default function Login({ onSuccess, modoRecuperacion = false }) {
  const [modo, setModo] = useState(modoRecuperacion ? 'nueva-contrasena' : 'login');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    if (modoRecuperacion) {
      setModo('nueva-contrasena');
      setError('');
      setMensaje('');
    }
  }, [modoRecuperacion]);

  const cambiarModo = (nuevoModo) => {
    setModo(nuevoModo);
    setError('');
    setMensaje('');
    setPassword('');
    setConfirmarPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');
    setCargando(true);

    try {
      if (modo === 'login') {
        const user = await iniciarSesion(correo, password);
        onSuccess(user);
      } else if (modo === 'registro') {
        if (!nombre.trim()) {
          throw new Error('Ingresa tu nombre completo.');
        }
        const { user, requiereConfirmacionEmail } = await registrarUsuario(
          correo,
          password,
          nombre
        );
        if (requiereConfirmacionEmail) {
          setMensaje(
            'Cuenta creada. Revisa tu correo electrónico para confirmar tu cuenta antes de iniciar sesión.'
          );
          setModo('login');
          setPassword('');
        } else if (user) {
          onSuccess(user);
        }
      } else if (modo === 'recuperar') {
        await solicitarRecuperacionContrasena(correo);
        setMensaje(
          'Te enviamos un enlace a tu correo electrónico para restablecer tu contraseña. Revisa también la carpeta de spam.'
        );
      } else if (modo === 'nueva-contrasena') {
        if (password.length < 6) {
          throw new Error('La contraseña debe tener al menos 6 caracteres.');
        }
        if (password !== confirmarPassword) {
          throw new Error('Las contraseñas no coinciden.');
        }
        const user = await actualizarContrasena(password);
        window.history.replaceState(null, '', window.location.pathname);
        if (user) {
          onSuccess(user);
        } else {
          setMensaje('Contraseña actualizada correctamente. Ya puedes iniciar sesión.');
          cambiarModo('login');
        }
      }
    } catch (err) {
      setError(err.message || 'Ocurrió un error inesperado.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between px-7 pt-10 pb-8 bg-[#FAFAFA] overflow-y-auto">
      <div>
        {/* Encabezado */}
        <div className="flex flex-col items-center text-center mb-7">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-fuchsia-600 via-purple-800 to-slate-900 flex items-center justify-center text-white shadow-md mb-3.5">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">
            Portal de evidencias
          </h1>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Tu trabajo, respaldado en un solo lugar.
          </p>
        </div>

        {/* Título de vista */}
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            {modo === 'login' && 'Te damos la bienvenida'}
            {modo === 'registro' && 'Crear nueva cuenta'}
            {modo === 'recuperar' && 'Recuperar contraseña'}
            {modo === 'nueva-contrasena' && 'Nueva contraseña'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {modo === 'login' && 'Inicia sesión con tu cuenta vinculada para acceder.'}
            {modo === 'registro' && 'Registra tus datos para respaldar tu trayectoria.'}
            {modo === 'recuperar' &&
              'Ingresa tu correo y te enviaremos un enlace para restablecer tu clave.'}
            {modo === 'nueva-contrasena' &&
              'Escribe tu nueva contraseña de acceso para continuar.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600">
            {error}
          </div>
        )}

        {mensaje && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{mensaje}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {modo === 'registro' && (
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Nombre completo
              </label>
              <div className="relative flex items-center">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5" />
                <input
                  type="text"
                  required
                  placeholder="Ej. César Luis Carrazco Hernández"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full h-11 pl-10 pr-3.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-[#236B63]"
                />
              </div>
            </div>
          )}

          {modo !== 'nueva-contrasena' && (
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Correo electrónico
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5" />
                <input
                  type="email"
                  required
                  placeholder="correo@ejemplo.com"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  className="w-full h-11 pl-10 pr-3.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-[#236B63]"
                />
              </div>
            </div>
          )}

          {(modo === 'login' || modo === 'registro' || modo === 'nueva-contrasena') && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-800">
                  {modo === 'nueva-contrasena' ? 'Nueva contraseña' : 'Contraseña'}
                </label>
                {modo === 'login' && (
                  <button
                    type="button"
                    onClick={() => cambiarModo('recuperar')}
                    className="text-[11px] font-semibold text-[#236B63] hover:underline cursor-pointer"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                )}
              </div>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5" />
                <input
                  type={verPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 pl-10 pr-10 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-[#236B63]"
                />
                <button
                  type="button"
                  onClick={() => setVerPassword(!verPassword)}
                  className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {verPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {modo === 'nueva-contrasena' && (
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Confirmar nueva contraseña
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5" />
                <input
                  type={verPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="Repite tu nueva contraseña"
                  value={confirmarPassword}
                  onChange={(e) => setConfirmarPassword(e.target.value)}
                  className="w-full h-11 pl-10 pr-3.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-[#236B63]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={cargando}
            className="w-full h-11 bg-[#236B63] hover:bg-[#1b544e] disabled:opacity-60 text-white font-semibold text-xs rounded-xl shadow-xs flex items-center justify-center gap-2 transition cursor-pointer mt-2"
          >
            <span>
              {cargando
                ? 'Procesando...'
                : modo === 'login'
                ? 'Iniciar Sesión'
                : modo === 'registro'
                ? 'Crear Cuenta'
                : modo === 'recuperar'
                ? 'Enviar enlace de recuperación'
                : 'Guardar nueva contraseña'}
            </span>
            {!cargando && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {/* Navegación secundaria */}
        <div className="mt-5 text-center">
          {modo === 'login' && (
            <button
              type="button"
              onClick={() => cambiarModo('registro')}
              className="text-xs font-semibold text-[#236B63] hover:underline cursor-pointer"
            >
              Crear nueva cuenta (Registro)
            </button>
          )}

          {(modo === 'registro' || modo === 'recuperar') && (
            <button
              type="button"
              onClick={() => cambiarModo('login')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver a iniciar sesión</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 text-center pt-6">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
        <span>Acceso exclusivo con cuenta verificada por correo y contraseña.</span>
      </div>
    </div>
  );
}