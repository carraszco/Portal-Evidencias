import { useState, useEffect } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  User,
  ArrowLeft,
} from 'lucide-react';
import {
  iniciarSesion,
  registrarUsuario,
  solicitarRecuperacionContrasena,
  actualizarContrasena,
} from '../services/portalService';

function IconoPortal() {
  return (
    <div className="w-16 h-16 rounded-2xl bg-blue-700 shadow-lg shadow-blue-700/20 flex items-center justify-center mx-auto mb-4">
      <svg
        viewBox="0 0 64 64"
        className="w-9 h-9"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M19 12H35L45 22V48C45 50.2091 43.2091 52 41 52H19C16.7909 52 15 50.2091 15 48V16C15 13.7909 16.7909 12 19 12Z"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M34 12V22H44"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M22 29H35M22 36H31M22 43H26"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="44" cy="44" r="11" fill="#FFFFFF" />
        <path
          d="M39.5 44.2L42.5 47.2L48.8 41"
          stroke="#1D4ED8"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export default function Login({ modoRecuperacion = false, onSuccess }) {
  const [modo, setModo] = useState(modoRecuperacion ? 'nueva-password' : 'login');
  const [nombreCompleto, setNombreCompleto] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    if (modoRecuperacion) {
      setModo('nueva-password');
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
        if (!nombreCompleto.trim()) {
          throw new Error('Ingresa tu nombre completo.');
        }
        const { user, requiereConfirmacionEmail } = await registrarUsuario(
          correo,
          password,
          nombreCompleto
        );
        if (requiereConfirmacionEmail) {
          setMensaje(
            'Cuenta creada. Revisa tu bandeja de entrada para confirmar tu correo antes de iniciar sesión.'
          );
          setModo('login');
          setPassword('');
        } else if (user) {
          onSuccess(user);
        }
      } else if (modo === 'recuperar') {
        await solicitarRecuperacionContrasena(correo);
        setMensaje(
          'Te enviamos un enlace a tu correo para restablecer tu contraseña.'
        );
      } else if (modo === 'nueva-password') {
        if (password.length < 6) {
          throw new Error('La nueva contraseña debe tener al menos 6 caracteres.');
        }
        if (password !== confirmarPassword) {
          throw new Error('Las contraseñas no coinciden.');
        }
        const user = await actualizarContrasena(password);
        onSuccess(user);
      }
    } catch (err) {
      setError(err.message || 'Ocurrió un error al procesar la solicitud.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between bg-[#FAFAFA] px-6 py-8 overflow-y-auto">
      <div className="my-auto">
        <div className="text-center mb-8">
          <IconoPortal />
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Portal de evidencias
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Tu trabajo, respaldado en un solo lugar.
          </p>
        </div>

        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            {modo === 'login' && 'Te damos la bienvenida'}
            {modo === 'registro' && 'Crear nueva cuenta'}
            {modo === 'recuperar' && 'Recuperar acceso'}
            {modo === 'nueva-password' && 'Nueva contraseña'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {modo === 'login' && 'Inicia sesión con tu cuenta vinculada para acceder.'}
            {modo === 'registro' && 'Registra tus datos para comenzar tu portafolio.'}
            {modo === 'recuperar' && 'Ingresa tu correo para recibir un enlace de recuperación.'}
            {modo === 'nueva-password' && 'Define una nueva contraseña segura para tu cuenta.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600">
            {error}
          </div>
        )}

        {mensaje && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
            {mensaje}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {modo === 'registro' && (
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Nombre completo
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="Ej. César Luis Carrazco Hernández"
                  value={nombreCompleto}
                  onChange={(e) => setNombreCompleto(e.target.value)}
                  className="w-full h-11 pl-10 pr-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          )}

          {modo !== 'nueva-password' && (
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="correo@ejemplo.com"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  className="w-full h-11 pl-10 pr-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          )}

          {(modo === 'login' || modo === 'registro' || modo === 'nueva-password') && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-800">
                  {modo === 'nueva-password' ? 'Nueva contraseña' : 'Contraseña'}
                </label>
                {modo === 'login' && (
                  <button
                    type="button"
                    onClick={() => cambiarModo('recuperar')}
                    className="text-[11px] font-semibold text-blue-700 hover:underline cursor-pointer"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={verPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 pl-10 pr-10 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                />
                <button
                  type="button"
                  onClick={() => setVerPassword(!verPassword)}
                  className="text-slate-400 hover:text-slate-600 absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  {verPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          )}

          {modo === 'nueva-password' && (
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Confirmar contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={verPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="Repite tu nueva contraseña"
                  value={confirmarPassword}
                  onChange={(e) => setConfirmarPassword(e.target.value)}
                  className="w-full h-11 pl-10 pr-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={cargando}
            className="w-full h-11 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition cursor-pointer mt-2"
          >
            <span>
              {cargando
                ? 'Procesando...'
                : modo === 'login'
                ? 'Iniciar Sesión'
                : modo === 'registro'
                ? 'Crear Cuenta'
                : modo === 'recuperar'
                ? 'Enviar enlace'
                : 'Guardar contraseña'}
            </span>
            {!cargando && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-5 text-center">
          {modo === 'login' ? (
            <button
              type="button"
              onClick={() => cambiarModo('registro')}
              className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              Crear nueva cuenta (Registro)
            </button>
          ) : (
            <button
              type="button"
              onClick={() => cambiarModo('login')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver a iniciar sesión</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-6">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
        <span>Acceso exclusivo con cuenta verificada por correo y contraseña.</span>
      </div>
    </div>
  );
}