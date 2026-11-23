import { useState } from 'react';
import { ArrowRight, Sparkles, Eye, EyeOff, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { iniciarSesion, registrarUsuario } from '../services/portalService';

export default function Login({ onSuccess }) {
  const [esRegistro, setEsRegistro] = useState(false);
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [mensajeVerificacion, setMensajeVerificacion] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMensajeVerificacion('');

    if (esRegistro) {
      if (nombre.trim().length < 3) {
        setError('Ingresa tu nombre completo.');
        return;
      }
      if (password !== confirmarPassword) {
        setError('Las contraseñas no coinciden.');
        return;
      }
    }

    setCargando(true);

    try {
      if (esRegistro) {
        const { user, requiereConfirmacionEmail } = await registrarUsuario(
          correo,
          password,
          nombre
        );

        if (requiereConfirmacionEmail) {
          setMensajeVerificacion(
            `Enviamos un enlace de verificación a ${correo}. Confirma tu correo para iniciar sesión.`
          );
          setEsRegistro(false);
          setPassword('');
          setConfirmarPassword('');
        } else if (user) {
          onSuccess(user);
        }
      } else {
        const user = await iniciarSesion(correo, password);
        onSuccess(user);
      }
    } catch (err) {
      setError(err.message || 'Ocurrió un error al verificar tu cuenta.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between px-7 pt-10 pb-7 bg-[#FAFAFA] overflow-y-auto">
      <div>
        <div className="flex flex-col items-center text-center mb-7">
          <div className="w-20 h-20 rounded-full bg-gradient-to-b from-fuchsia-700 via-purple-950 to-slate-950 shadow-md mb-4 flex items-center justify-center">
            <Sparkles className="w-7 h-7 text-fuchsia-200/80" />
          </div>
          <h1 className="text-xl font-semibold text-slate-800 tracking-tight">
            Portal de evidencias
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Tu trabajo, respaldado en un solo lugar.
          </p>
        </div>

        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-800">
            {esRegistro ? 'Crear nueva cuenta' : 'Te damos la bienvenida'}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {esRegistro
              ? 'Vincula tu correo y contraseña para resguardar tus evidencias.'
              : 'Inicia sesión con tu cuenta vinculada para acceder.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600">
            {error}
          </div>
        )}

        {mensajeVerificacion && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{mensajeVerificacion}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {esRegistro && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nombre completo
              </label>
              <input
                type="text"
                required
                placeholder="Ej. César Luis Carrazco Hernández"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-[#236B63]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              placeholder="correo@ejemplo.com"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-[#236B63]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Contraseña
            </label>
            <div className="relative flex items-center">
              <input
                type={verPassword ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 pl-3.5 pr-10 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-[#236B63]"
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

          {esRegistro && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Confirmar contraseña
              </label>
              <input
                type={verPassword ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Repite tu contraseña"
                value={confirmarPassword}
                onChange={(e) => setConfirmarPassword(e.target.value)}
                className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-[#236B63]"
              />
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={cargando}
              className="w-full h-12 bg-[#236B63] hover:bg-[#1c5750] disabled:opacity-60 text-white font-medium text-sm rounded-xl flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <span>
                {cargando
                  ? 'Verificando cuenta...'
                  : esRegistro
                  ? 'Registrar y vincular cuenta'
                  : 'Iniciar Sesión'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="mt-5 flex flex-col items-center">
          <button
            type="button"
            onClick={() => {
              setEsRegistro(!esRegistro);
              setError('');
              setMensajeVerificacion('');
              setConfirmarPassword('');
            }}
            className="text-xs font-semibold text-[#236B63] hover:underline cursor-pointer"
          >
            {esRegistro
              ? 'Ya tengo cuenta (Iniciar Sesión)'
              : 'Crear nueva cuenta (Registro)'}
          </button>
        </div>
      </div>

      <div className="pt-4 mt-4 border-t border-slate-200/70 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center">
        <ShieldCheck className="w-3.5 h-3.5 text-[#236B63] shrink-0" />
        <span>Acceso exclusivo con cuenta verificada por correo y contraseña.</span>
      </div>
    </div>
  );
}