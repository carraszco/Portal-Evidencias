import { useState, useEffect } from 'react';
import {
  Menu,
  GraduationCap,
  Award,
  Briefcase,
  FolderGit2,
  Code2,
  FileText,
  Clock,
  FileCheck2,
  ChevronRight,
  UserCheck,
  AlertCircle,
} from 'lucide-react';

const TARJETAS_SECCION = [
  {
    id: 'academica',
    titulo: 'Formación Académica',
    subtitulo: 'Grados y estudios',
    icon: GraduationCap,
    color: 'bg-indigo-50 text-indigo-600',
  },
  {
    id: 'extraordinaria',
    titulo: 'Formación Extraordinaria',
    subtitulo: 'Cursos y constancias',
    icon: Award,
    color: 'bg-blue-50 text-blue-600',
  },
  {
    id: 'laboral',
    titulo: 'Experiencia Laboral',
    subtitulo: 'Puestos y trayectoria',
    icon: Briefcase,
    color: 'bg-emerald-50 text-emerald-700',
  },
  {
    id: 'proyectos',
    titulo: 'Proyectos / Prácticas',
    subtitulo: 'Sistemas y portafolio',
    icon: FolderGit2,
    color: 'bg-violet-50 text-violet-600',
  },
  {
    id: 'habilidades',
    titulo: 'Habilidades',
    subtitulo: 'Técnicas e idiomas',
    icon: Code2,
    color: 'bg-amber-50 text-amber-600',
  },
];

const ETIQUETAS_SECCION = {
  academica: 'Académica',
  extraordinaria: 'Extraordinaria',
  laboral: 'Laboral',
  proyectos: 'Proyecto',
  habilidades: 'Habilidad',
};

export default function Dashboard({
  perfil,
  evidencias = [],
  onOpenDrawer,
  onNavigate,
}) {
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [perfil?.avatar_url]);

  const primerNombre = perfil?.nombre_completo?.trim()
    ? perfil.nombre_completo.trim().split(/\s+/)[0]
    : 'Bienvenido';

  const totalEvidencias = evidencias.length;

  const totalHoras = evidencias
    .filter((e) => e.seccion === 'extraordinaria')
    .reduce((acc, item) => acc + Number(item.horas || 0), 0);

  const totalProyectosYLaboral = evidencias.filter(
    (e) => e.seccion === 'proyectos' || e.seccion === 'laboral'
  ).length;

  const perfilCompleto = Boolean(
    perfil?.nombre_completo?.trim() &&
      perfil?.telefono?.trim() &&
      perfil?.ubicacion?.trim()
  );

  const contarPorSeccion = (seccionId) =>
    evidencias.filter((e) => e.seccion === seccionId).length;

  const recientes = evidencias.slice(0, 3);

  return (
    <div className="flex-1 flex flex-col px-5 pt-6 pb-6 bg-[#F8FAFC] relative overflow-y-auto">
      {/* Barra superior */}
      <div className="flex items-center justify-between mb-5">
        <button
          type="button"
          onClick={onOpenDrawer}
          className="w-9 h-9 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-50 shadow-2xs cursor-pointer"
          title="Abrir menú"
        >
          <Menu className="w-4 h-4" />
        </button>

        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Panel General
        </span>

        <button
          type="button"
          onClick={() => onNavigate('editar-perfil')}
          title="Editar perfil"
          className="cursor-pointer rounded-full"
        >
          {perfil?.avatar_url && !avatarError ? (
            <img
              src={perfil.avatar_url}
              alt="Avatar"
              onError={() => setAvatarError(true)}
              className="w-9 h-9 rounded-full object-cover border border-slate-200 shadow-2xs"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-gradient-to-b from-fuchsia-700 via-purple-950 to-slate-950 shadow-2xs" />
          )}
        </button>
      </div>

      {/* Saludo */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Hola, {primerNombre}
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Resumen general de tu portafolio y trayectoria.
        </p>
      </div>

      {/* Aviso de estado del perfil */}
      <button
        type="button"
        onClick={() => onNavigate('editar-perfil')}
        className={`w-full text-left mb-4 p-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition ${
          perfilCompleto
            ? 'bg-emerald-50/70 border-emerald-200/80 text-emerald-900'
            : 'bg-amber-50/80 border-amber-200/80 text-amber-900'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {perfilCompleto ? (
            <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          )}
          <div className="min-w-0">
            <p className="text-xs font-bold truncate">
              {perfilCompleto ? 'Perfil profesional completo' : 'Completa tus datos de contacto'}
            </p>
            <p className="text-[11px] opacity-80 truncate">
              {perfilCompleto
                ? 'Datos básicos listos para generar tu currículum.'
                : 'Agrega tu teléfono, ciudad o enlaces para tu currículum.'}
            </p>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 opacity-60 shrink-0" />
      </button>

      {/* Métricas principales (KPIs) */}
      <div className="grid grid-cols-3 gap-2.5 mb-5">
        <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs">
          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-2">
            <FileCheck2 className="w-3.5 h-3.5" />
          </div>
          <p className="text-lg font-bold text-slate-900 leading-none">
            {totalEvidencias}
          </p>
          <p className="text-[10px] text-slate-500 mt-1">Evidencias</p>
        </div>

        <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs">
          <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2">
            <Clock className="w-3.5 h-3.5" />
          </div>
          <p className="text-lg font-bold text-slate-900 leading-none">
            {totalHoras}h
          </p>
          <p className="text-[10px] text-slate-500 mt-1">Formación</p>
        </div>

        <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs">
          <div className="w-7 h-7 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center mb-2">
            <FolderGit2 className="w-3.5 h-3.5" />
          </div>
          <p className="text-lg font-bold text-slate-900 leading-none">
            {totalProyectosYLaboral}
          </p>
          <p className="text-[10px] text-slate-500 mt-1">Experiencia</p>
        </div>
      </div>

      {/* Accesos directos a cada apartado */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm font-bold text-slate-900">Mi trayectoria</h2>
          <span className="text-[11px] text-slate-400">5 apartados</span>
        </div>

        <div className="space-y-2">
          {TARJETAS_SECCION.map((sec) => {
            const Icono = sec.icon;
            const cantidad = contarPorSeccion(sec.id);

            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onNavigate(sec.id)}
                className="w-full bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs flex items-center justify-between hover:border-blue-200 transition cursor-pointer text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${sec.color}`}
                  >
                    <Icono className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-slate-900 truncate">
                      {sec.titulo}
                    </h3>
                    <p className="text-[11px] text-slate-500 truncate">
                      {sec.subtitulo}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                    {cantidad}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Actividad reciente */}
      <div className="mb-5">
        <h2 className="text-sm font-bold text-slate-900 mb-2.5">
          Agregados recientemente
        </h2>

        {recientes.length === 0 ? (
          <div className="bg-white p-4 rounded-2xl border border-dashed border-slate-200 text-center">
            <p className="text-xs text-slate-500">
              Aún no tienes registros en tu portafolio.
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Entra a cualquier apartado arriba para comenzar.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {recientes.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.seccion)}
                className="w-full text-left bg-white px-3.5 py-2.5 rounded-xl border border-slate-100 flex items-center justify-between gap-2 hover:border-blue-200 transition cursor-pointer"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold text-blue-600">
                    {ETIQUETAS_SECCION[item.seccion] || item.categoria}
                  </span>
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {item.titulo}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {item.institucion} • {item.fecha_obtencion}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Botón rápido para ver y exportar CV */}
      <button
        type="button"
        onClick={() => onNavigate('imprimir-cv')}
        className="w-full py-3 px-4 bg-blue-700 hover:bg-blue-800 text-white rounded-2xl shadow-sm flex items-center justify-center gap-2 text-xs font-semibold transition cursor-pointer mt-auto"
      >
        <FileText className="w-4 h-4" />
        <span>Vista previa y PDF del CV</span>
      </button>
    </div>
  );
}