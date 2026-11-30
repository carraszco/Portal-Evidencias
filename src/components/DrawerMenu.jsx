import { useState, useEffect } from 'react';
import { X, ShieldCheck, FileText, LogOut, Sun, Moon } from 'lucide-react';

const ITEMS_NAVEGACION = [
  { id: 'dashboard', label: 'Inicio' },
  { id: 'editar-perfil', label: 'Perfil' },
  { id: 'academica', label: 'Formación Académica' },
  { id: 'extraordinaria', label: 'Formación Extraordinaria' },
  { id: 'laboral', label: 'Experiencia Laboral' },
  { id: 'proyectos', label: 'Proyectos/Prácticas' },
  { id: 'habilidades', label: 'Habilidades' },
];

const formatearFechaActualizacion = (fechaIso) => {
  if (!fechaIso) return 'Sin cambios recientes';
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) return 'Sin cambios recientes';
  return fecha.toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export default function DrawerMenu({
  abierto,
  perfil,
  vistaActiva,
  tema = 'claro',
  onAlternarTema,
  onClose,
  onNavigate,
  onLogout,
}) {
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [perfil?.avatar_url]);

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 sm:absolute z-50 flex">
      {/* Fondo oscuro */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-[1px]"
      />

      {/* Panel lateral ajustado al viewport visible */}
      <aside className="relative z-10 w-[82%] max-w-[310px] h-[100dvh] sm:h-full bg-white shadow-2xl flex flex-col justify-between p-5 overflow-y-auto">
        <div>
          {/* Encabezado */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-blue-700">Mi currículum</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar menú"
              className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Datos del usuario */}
          <div className="mb-4">
            {perfil?.avatar_url && !avatarError ? (
              <img
                src={perfil.avatar_url}
                alt="Avatar"
                onError={() => setAvatarError(true)}
                className="w-11 h-11 rounded-full object-cover border border-slate-200 mb-2.5"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-gradient-to-b from-fuchsia-700 via-purple-950 to-slate-950 mb-2.5" />
            )}

            <h2 className="text-base font-bold text-slate-900 leading-snug">
              {perfil?.nombre_completo || 'Usuario'}
            </h2>

            {perfil?.correo && (
              <p className="flex items-center gap-1 text-[11px] text-slate-500 mt-1 truncate">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{perfil.correo}</span>
              </p>
            )}
          </div>

          {/* Navegación */}
          <div className="border-t border-slate-100 pt-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-1.5">
              Navegación
            </p>

            <nav className="space-y-0.5">
              {ITEMS_NAVEGACION.map((item) => {
                const activo = vistaActiva === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs transition cursor-pointer ${
                      activo
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 font-bold'
                        : 'text-slate-700 font-medium hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => onNavigate('imprimir-cv')}
              className="w-full mt-3 py-2.5 px-3.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 dark:hover:bg-slate-800/60 text-blue-700 text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Vista previa y PDF del CV</span>
            </button>
          </div>
        </div>

        {/* Pie del menú */}
        <div className="border-t border-slate-100 pt-3 mt-4 space-y-3 shrink-0">
          {onAlternarTema && (
            <button
              type="button"
              onClick={onAlternarTema}
              className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/70 transition cursor-pointer"
            >
              <span className="flex items-center gap-2">
                {tema === 'oscuro' ? (
                  <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                ) : (
                  <Moon className="w-4 h-4 text-blue-600 shrink-0" />
                )}
                <span>{tema === 'oscuro' ? 'Tema claro' : 'Tema oscuro'}</span>
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-500 border border-slate-200">
                {tema === 'oscuro' ? 'Oscuro' : 'Claro'}
              </span>
            </button>
          )}

          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                <span className="text-[11px] font-semibold text-slate-700">
                  CV actualizado
                </span>
              </div>
              <p className="text-[10px] text-slate-400 pl-3 truncate">
                {formatearFechaActualizacion(perfil?.actualizado_en)}
              </p>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-600 px-2 py-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}