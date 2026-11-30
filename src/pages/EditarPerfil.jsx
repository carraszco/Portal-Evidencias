import { useState, useRef } from 'react';
import {
  ChevronLeft,
  Pencil,
  User,
  Phone,
  MapPin,
  Link2,
  Mail,
  Lock,
  ShieldCheck,
  Plus,
  X,
} from 'lucide-react';
import { actualizarPerfil, subirArchivo } from '../services/portalService';

const normalizarUrl = (valor = '') => {
  const limpia = valor.trim();
  if (!limpia) return '';
  return /^https?:\/\//i.test(limpia) ? limpia : `https://${limpia}`;
};

export default function EditarPerfil({ userId, perfilInicial, onBack, onSaved }) {
  const [form, setForm] = useState({
    nombre_completo: perfilInicial?.nombre_completo || '',
    telefono: perfilInicial?.telefono || '',
    ubicacion: perfilInicial?.ubicacion || '',
    github: perfilInicial?.github || '',
    linkedin: perfilInicial?.linkedin || '',
    resumen: perfilInicial?.resumen || '',
    correo: perfilInicial?.correo || '',
    avatar_url: perfilInicial?.avatar_url || '',
    organizaciones: perfilInicial?.organizaciones || [],
  });
  const [nuevaOrg, setNuevaOrg] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const agregarOrganizacion = () => {
    const limpia = nuevaOrg.trim();
    if (!limpia) return;
    if (!form.organizaciones.includes(limpia)) {
      setForm((prev) => ({
        ...prev,
        organizaciones: [...prev.organizaciones, limpia],
      }));
    }
    setNuevaOrg('');
  };

  const quitarOrganizacion = (org) => {
    setForm((prev) => ({
      ...prev,
      organizaciones: prev.organizaciones.filter((item) => item !== org),
    }));
  };

  const handleFotoChange = async (e) => {
    const archivo = e.target.files?.[0];
    e.target.value = '';
    if (!archivo || !userId) return;

    if (!archivo.type.startsWith('image/')) {
      setError('Selecciona un archivo de imagen válido (JPG, PNG o WebP).');
      return;
    }

    setError('');
    setSubiendoFoto(true);

    try {
      const url = await subirArchivo(userId, archivo);
      setAvatarError(false);
      setForm((prev) => ({ ...prev, avatar_url: url }));
    } catch (err) {
      setError(err.message || 'Error al subir la foto.');
    } finally {
      setSubiendoFoto(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId) return;
    setError('');

    const nombreLimpio = form.nombre_completo.trim();
    if (!nombreLimpio) {
      setError('El nombre completo es obligatorio.');
      return;
    }

    if (form.telefono && form.telefono.replace(/\D/g, '').length < 10) {
      setError('Ingresa un número de teléfono válido a 10 dígitos.');
      return;
    }

    const orgPendiente = nuevaOrg.trim();
    const organizacionesFinales =
      orgPendiente && !form.organizaciones.includes(orgPendiente)
        ? [...form.organizaciones, orgPendiente]
        : form.organizaciones;

    setGuardando(true);
    try {
      const datosGuardar = {
        nombre_completo: nombreLimpio,
        telefono: form.telefono.trim(),
        ubicacion: form.ubicacion.trim(),
        github: normalizarUrl(form.github),
        linkedin: normalizarUrl(form.linkedin),
        resumen: form.resumen.trim(),
        avatar_url: form.avatar_url,
        organizaciones: organizacionesFinales,
      };

      const actualizado = await actualizarPerfil(userId, datosGuardar);
      setNuevaOrg('');
      onSaved({ ...actualizado, correo: form.correo });
      onBack();
    } catch (err) {
      setError(err.message || 'No se pudo guardar el perfil.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col px-6 pt-6 pb-6 bg-white overflow-y-auto">
      <div className="flex items-center justify-between mb-5">
        <button
          type="button"
          onClick={onBack}
          className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h1 className="text-sm font-bold text-slate-800">Editar perfil</h1>
        <div className="w-8" />
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600">
          {error}
        </div>
      )}

      <div className="flex flex-col items-center mb-5">
        <div className="relative">
          {form.avatar_url && !avatarError ? (
            <img
              src={form.avatar_url}
              alt="Avatar"
              onError={() => setAvatarError(true)}
              className="w-20 h-20 rounded-full object-cover shadow-sm"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gradient-to-b from-fuchsia-700 via-purple-950 to-slate-950 shadow-sm" />
          )}
          <button
            type="button"
            disabled={subiendoFoto}
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-blue-600 text-white border-2 border-white flex items-center justify-center shadow cursor-pointer"
          >
            <Pencil className="w-3 h-3" />
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFotoChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={subiendoFoto}
          onClick={() => fileInputRef.current?.click()}
          className="text-xs font-semibold text-blue-600 mt-2 hover:underline cursor-pointer"
        >
          {subiendoFoto ? 'Subiendo imagen...' : 'Cambiar foto'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between">
        <div className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">Nombre completo</label>
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5" />
              <input
                type="text"
                required
                placeholder="Ej. César Luis Carrazco Hernández"
                value={form.nombre_completo}
                onChange={(e) => setForm({ ...form, nombre_completo: e.target.value })}
                className="w-full h-11 pl-10 pr-3.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-purple-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">Teléfono</label>
              <div className="relative flex items-center">
                <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3" />
                <input
                  type="tel"
                  placeholder="844 123 4567"
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                  className="w-full h-11 pl-9 pr-3 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-purple-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">Ubicación</label>
              <div className="relative flex items-center">
                <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3" />
                <input
                  type="text"
                  placeholder="Ramos Arizpe, Coah."
                  value={form.ubicacion}
                  onChange={(e) => setForm({ ...form, ubicacion: e.target.value })}
                  className="w-full h-11 pl-9 pr-3 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-purple-600"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">GitHub o Portafolio</label>
            <div className="relative flex items-center">
              <Link2 className="w-4 h-4 text-slate-400 absolute left-3.5" />
              <input
                type="text"
                placeholder="https://github.com/tu-usuario"
                value={form.github}
                onChange={(e) => setForm({ ...form, github: e.target.value })}
                className="w-full h-11 pl-10 pr-3.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-purple-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">LinkedIn</label>
            <div className="relative flex items-center">
              <Link2 className="w-4 h-4 text-slate-400 absolute left-3.5" />
              <input
                type="text"
                placeholder="https://linkedin.com/in/tu-perfil"
                value={form.linkedin}
                onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                className="w-full h-11 pl-10 pr-3.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-purple-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1">Acerca de mí (para CV)</label>
            <textarea
              rows={2}
              placeholder="Ej. Estudiante de Ingeniería en Desarrollo de Software Multiplataforma enfocado en aplicaciones web y móviles..."
              value={form.resumen}
              onChange={(e) => setForm({ ...form, resumen: e.target.value })}
              className="w-full p-3 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:border-purple-600"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-800">Correo electrónico</label>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3 h-3" />
                Cuenta enlazada
              </span>
            </div>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5" />
              <input
                type="email"
                disabled
                value={form.correo}
                className="w-full h-11 pl-10 pr-3.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-medium text-slate-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="pt-1">
            <label className="block text-xs font-bold text-slate-800 mb-1.5">
              Comunidades / Organizaciones
            </label>
            {form.organizaciones.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {form.organizaciones.map((org) => (
                  <span
                    key={org}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 text-[#6D4C9F] text-[11px] font-semibold"
                  >
                    <span>{org}</span>
                    <button
                      type="button"
                      aria-label={`Quitar ${org}`}
                      onClick={() => quitarOrganizacion(org)}
                      className="p-0.5 hover:text-red-500 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-1.5">
              <input
                type="text"
                placeholder="Ej. Club de Programación, IEEE..."
                value={nuevaOrg}
                onChange={(e) => setNuevaOrg(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    agregarOrganizacion();
                  }
                }}
                className="flex-1 h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-purple-600"
              />
              <button
                type="button"
                onClick={agregarOrganizacion}
                className="px-3 h-9 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6">
          <button
            type="submit"
            disabled={guardando || subiendoFoto}
            className="w-full h-12 bg-[#6D4C9F] hover:bg-[#5b3e87] disabled:opacity-60 text-white font-semibold text-sm rounded-xl shadow-sm transition cursor-pointer"
          >
            {guardando ? 'Guardando...' : 'Guardar'}
          </button>
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 mt-3">
            <Lock className="w-3 h-3" />
            <span>Tus datos están seguros y protegidos.</span>
          </div>
        </div>
      </form>
    </div>
  );
}