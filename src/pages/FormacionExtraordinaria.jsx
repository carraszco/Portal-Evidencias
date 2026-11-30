import { useState } from 'react';
import {
  ArrowLeft,
  Menu,
  ListFilter,
  Microscope,
  Presentation,
  TrendingUp,
  FilePenLine,
  Award,
  ChevronRight,
  Clock,
  Plus,
  X,
  Upload,
  Trash2,
  FileText,
  Pencil,
} from 'lucide-react';
import ModalConfirmacion from '../components/ModalConfirmacion';
import { abrirUrlExterna, validarArchivoAdjunto } from '../utils/archivosYEnlaces';

const CATEGORIAS = ['Cursos', 'Congresos', 'Conferencias', 'Certificados', 'Otro'];

const ICONOS_CATEGORIA = {
  Cursos: Microscope,
  Congresos: Presentation,
  Conferencias: TrendingUp,
  Certificados: Award,
  Otro: FilePenLine,
};

const FORM_INICIAL = {
  titulo: '',
  institucion: '',
  categoria: 'Cursos',
  fecha_obtencion: '',
  horas: '',
  archivo: null,
};

export default function FormacionExtraordinaria({
  evidencias = [],
  onBack,
  onOpenDrawer,
  onAgregarEvidencia,
  onEditarEvidencia,
  onEliminarEvidencia,
}) {
  const [categoriaActiva, setCategoriaActiva] = useState('Cursos');
  const [ordenPorHoras, setOrdenPorHoras] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const [errorDetalle, setErrorDetalle] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorModal, setErrorModal] = useState('');
  const [nuevo, setNuevo] = useState(FORM_INICIAL);

  const filtradas = evidencias
    .filter((item) => item.categoria === categoriaActiva)
    .sort((a, b) => (ordenPorHoras ? Number(b.horas || 0) - Number(a.horas || 0) : 0));

  const totalHoras = evidencias.reduce((acc, item) => acc + Number(item.horas || 0), 0);

  const abrirNuevo = () => {
    setEditandoId(null);
    setNuevo({ ...FORM_INICIAL, categoria: categoriaActiva });
    setErrorModal('');
    setModalAbierto(true);
  };

  const abrirEdicion = (item) => {
    setEditandoId(item.id);
    setNuevo({
      titulo: item.titulo || '',
      institucion: item.institucion || '',
      categoria: item.categoria || 'Cursos',
      fecha_obtencion: item.fecha_obtencion || '',
      horas: Number(item.horas) > 0 ? String(item.horas) : '',
      archivo: null,
    });
    setDetalle(null);
    setErrorDetalle('');
    setErrorModal('');
    setModalAbierto(true);
  };

  const handleArchivoChange = (e) => {
    const archivo = e.target.files?.[0] || null;
    e.target.value = '';
    const errorArchivo = validarArchivoAdjunto(archivo);
    if (errorArchivo) {
      setErrorModal(errorArchivo);
      return;
    }
    setErrorModal('');
    setNuevo((prev) => ({ ...prev, archivo }));
  };

  const handleCrear = async (e) => {
    e.preventDefault();
    setErrorModal('');

    const titulo = nuevo.titulo.trim();
    const institucion = nuevo.institucion.trim();
    const fecha = nuevo.fecha_obtencion.trim();

    if (!titulo || !institucion || !fecha) {
      setErrorModal('Completa el título, institución y fecha.');
      return;
    }

    setGuardando(true);
    try {
      const payload = {
        seccion: 'extraordinaria',
        categoria: nuevo.categoria,
        titulo,
        institucion,
        fecha_obtencion: fecha,
        horas: Number(nuevo.horas || 0),
      };

      if (editandoId) {
        await onEditarEvidencia(editandoId, payload, nuevo.archivo);
      } else {
        await onAgregarEvidencia(payload, nuevo.archivo);
      }

      setCategoriaActiva(nuevo.categoria);
      setNuevo(FORM_INICIAL);
      setEditandoId(null);
      setModalAbierto(false);
    } catch (err) {
      setErrorModal(err.message || 'Ocurrió un error al guardar la evidencia.');
    } finally {
      setGuardando(false);
    }
  };

  const confirmarBorrado = async () => {
    if (!detalle || eliminando) return;

    setEliminando(true);
    setErrorDetalle('');
    try {
      await onEliminarEvidencia(detalle.id);
      setConfirmarEliminar(false);
      setDetalle(null);
    } catch (err) {
      setConfirmarEliminar(false);
      setErrorDetalle(err.message || 'No se pudo eliminar la evidencia.');
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] relative overflow-hidden">
      <div className="flex-1 overflow-y-auto px-5 pt-6 pb-24">
        <div className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 py-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Inicio</span>
          </button>
          <button
            type="button"
            onClick={onOpenDrawer}
            title="Abrir menú"
            className="w-9 h-9 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-50 shadow-2xs cursor-pointer"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>

        <div className="mb-4">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Formación Extraordinaria
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Cada aprendizaje, un paso en tu trayectoria.
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4">
          {CATEGORIAS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoriaActiva(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium shrink-0 transition cursor-pointer ${
                categoriaActiva === cat
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              Mis {categoriaActiva.toLowerCase()}
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[11px] font-bold">
              {filtradas.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOrdenPorHoras(!ordenPorHoras)}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <span>{ordenPorHoras ? 'Mayor duración' : 'Más recientes'}</span>
            <ListFilter className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-3">
          {filtradas.length === 0 ? (
            <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-200 text-center">
              <p className="text-xs text-slate-500">
                Aún no hay registros en {categoriaActiva.toLowerCase()}.
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Pulsa el botón + para agregar tu primera constancia.
              </p>
            </div>
          ) : (
            filtradas.map((item) => {
              const Icono = ICONOS_CATEGORIA[item.categoria] || FilePenLine;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setErrorDetalle('');
                    setDetalle(item);
                  }}
                  className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-3.5 hover:border-blue-200 transition cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Icono className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs font-bold text-slate-900 truncate">{item.titulo}</h3>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.institucion}</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {item.fecha_obtencion}
                      {Number(item.horas) > 0 ? `  •  ${item.horas} h` : ''}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-5">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>{totalHoras} horas de aprendizaje registradas</span>
        </div>
      </div>

      <button
        type="button"
        onClick={abrirNuevo}
        className="absolute bottom-6 right-5 z-20 w-12 h-12 bg-blue-700 hover:bg-blue-800 text-white rounded-2xl shadow-lg flex items-center justify-center transition cursor-pointer"
      >
        <Plus className="w-6 h-6" />
      </button>

      {detalle && (
        <div className="absolute inset-0 z-50 bg-slate-900/50 flex items-end justify-center">
          <div className="w-full bg-white rounded-t-3xl p-6 shadow-2xl space-y-4 max-h-[90%] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-semibold text-blue-600">{detalle.categoria}</span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">{detalle.titulo}</h3>
                <p className="text-xs text-slate-500">{detalle.institucion}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDetalle(null);
                  setErrorDetalle('');
                }}
                className="text-slate-400 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorDetalle && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-[11px] text-red-600">
                {errorDetalle}
              </div>
            )}

            <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600">
              <p>
                <strong>Fecha:</strong> {detalle.fecha_obtencion}
                {Number(detalle.horas) > 0 && (
                  <>
                    {' '}• <strong>Duración:</strong> {detalle.horas} horas
                  </>
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {detalle.archivo_url && (
                <button
                  type="button"
                  onClick={() => abrirUrlExterna(detalle.archivo_url)}
                  className="flex-1 h-10 bg-blue-50 text-blue-700 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>Constancia</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => abrirEdicion(detalle)}
                className="flex-1 h-10 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Editar</span>
              </button>
              <button
                type="button"
                disabled={eliminando}
                onClick={() => {
                  setErrorDetalle('');
                  setConfirmarEliminar(true);
                }}
                className="px-3.5 h-10 bg-red-50 text-red-600 disabled:opacity-50 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                title="Eliminar"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {modalAbierto && (
        <div className="absolute inset-0 z-50 bg-slate-900/50 flex items-end justify-center">
          <div className="w-full bg-white rounded-t-3xl p-6 shadow-2xl max-h-[90%] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                {editandoId ? 'Editar evidencia' : 'Nueva evidencia'}
              </h3>
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorModal && (
              <div className="mb-3 p-2.5 rounded-xl bg-red-50 border border-red-200 text-[11px] text-red-600">
                {errorModal}
              </div>
            )}

            <form onSubmit={handleCrear} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Categoría</label>
                <select
                  value={nuevo.categoria}
                  onChange={(e) => setNuevo({ ...nuevo, categoria: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                >
                  {CATEGORIAS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Título</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Desarrollo de APIs REST con .NET"
                  value={nuevo.titulo}
                  onChange={(e) => setNuevo({ ...nuevo, titulo: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Institución emisora</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Platzi / Microsoft Learn / UTC"
                  value={nuevo.institucion}
                  onChange={(e) => setNuevo({ ...nuevo, institucion: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Nov 2026"
                    value={nuevo.fecha_obtencion}
                    onChange={(e) => setNuevo({ ...nuevo, fecha_obtencion: e.target.value })}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Horas (opcional)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Ej. 20"
                    value={nuevo.horas}
                    onChange={(e) => setNuevo({ ...nuevo, horas: e.target.value })}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Respaldo (PDF o imagen)</label>
                <label className="w-full h-10 px-3 bg-slate-50 border border-dashed border-slate-300 rounded-xl flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
                  <Upload className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="truncate">
                    {nuevo.archivo
                      ? nuevo.archivo.name
                      : editandoId
                      ? 'Reemplazar archivo actual (opcional)...'
                      : 'Seleccionar archivo (máx. 5 MB)...'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    onChange={handleArchivoChange}
                    className="hidden"
                  />
                </label>
              </div>
              <button
                type="submit"
                disabled={guardando}
                className="w-full h-11 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-semibold text-xs rounded-xl cursor-pointer"
              >
                {guardando
                  ? 'Guardando...'
                  : editandoId
                  ? 'Actualizar evidencia'
                  : 'Guardar evidencia'}
              </button>
            </form>
          </div>
        </div>
      )}

      <ModalConfirmacion
        abierto={confirmarEliminar}
        titulo="¿Eliminar constancia?"
        mensaje={`Se eliminará "${detalle?.titulo || 'esta evidencia'}" de forma permanente, junto con su archivo adjunto si existe.`}
        cargando={eliminando}
        onConfirmar={confirmarBorrado}
        onCancelar={() => setConfirmarEliminar(false)}
      />
    </div>
  );
}