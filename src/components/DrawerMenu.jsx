import { X, Printer, LogOut, ShieldCheck } from 'lucide-react';

const SECCIONES = [
  { id: 'dashboard', label: 'Inicio (Dashboard)' },
  { id: 'editar-perfil', label: 'Perfil' },
  { id: 'academica', label: 'Formación Académica' },
  { id: 'extraordinaria', label: 'Formación Extraordinaria' },
  { id: 'laboral', label: 'Experiencia Laboral' },
  { id: 'proyectos', label: 'Proyectos/Prácticas' },
  { id: 'habilidades', label: 'Habilidades' },
];

export default function DrawerMenu({
  abierto,
  perfil,
  vistaActiva,
  onClose,
  onNavigate,
  onLogout,
}) {
  if (!abierto) return null;

  const fechaActualizada = perfil?.actualizado_en
    ? new Date(perfil.actualizado_en).toLocaleDateString('es-MX', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Sin actualizaciones aún';

  return (
    <div className="no-print absolute inset-0 z-40 flex bg-slate-900/35 backdrop-blur-[1px]">
      <aside className="w-[82%] h-full bg-white rounded-r-3xl shadow-xl flex flex-col justify-between p-6 overflow-y-auto">
        <div>
          <div className="flex items-center justify-between mb-6">
            <span className="text-xs font-bold text-blue-600">Mi currículum</span>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mb-6">
            {perfil?.avatar_url ? (
              <img
                src={perfil.avatar_url}
                alt="Avatar"
                className="w-12 h-12 rounded-full object-cover mb-3 shadow-sm"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-gradient-to-b from-fuchsia-700 via-purple-950 to-slate-950 mb-3 shadow-sm" />
            )}
            <h2 className="text-lg font-bold text-slate-900 leading-tight">
              {perfil?.nombre_completo || 'Completa tu perfil'}
            </h2>
            <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate">{perfil?.correo}</span>
            </div>
          </div>

          <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase mb-2 px-2">
            Navegación
          </p>

          <nav className="space-y-1">
            {SECCIONES.map((item) => {
              const activo = vistaActiva === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    onClose();
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm transition cursor-pointer ${
                    activo
                      ? 'bg-blue-50 text-blue-600 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50 font-medium'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-5">
            <button
              type="button"
              onClick={() => {
                onNavigate('imprimir-cv');
                onClose();
              }}
              className="w-full py-2.5 px-4 border border-slate-200 rounded-xl flex items-center gap-2.5 text-blue-600 hover:bg-blue-50/50 text-xs font-semibold transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir CV</span>
            </button>
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              <span>CV actualizado</span>
            </div>
            <p className="text-[11px] text-slate-400 pl-3 mt-0.5">{fechaActualizada}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            title="Cerrar sesión"
            className="flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Salir</span>
          </button>
        </div>
      </aside>

      <div className="flex-1" onClick={onClose} />
    </div>
  );
}