import { useState } from 'react';
import {
  ArrowLeft,
  Menu,
  GraduationCap,
  ChevronRight,
  Plus,
  X,
  Upload,
  Trash2,
  FileText,
  Pencil,
} from 'lucide-react';
import ModalConfirmacion from '../components/ModalConfirmacion';
import { abrirUrlExterna, validarArchivoAdjunto } from '../utils/archivosYEnlaces';

const NIVELES = ['Todos', 'Universidad', 'Preparatoria', 'Técnico', 'Posgrado'];
const ESTATUS_VALIDOS = ['En curso', 'Concluido', 'Titulado'];

const FORM_INICIAL = {
  categoria: 'Universidad',
  titulo: '',
  institucion: '',
  fecha_obtencion: '',
  estatus: 'En curso',
  promedio: '',
  archivo: null,
};

const obtenerPromedioTexto = (item) => {
  if (item?.descripcion && String(item.descripcion).trim()) {
    return String(item.descripcion).trim();
  }
  if (Number(item?.horas) > 0) {
    return String(item.horas);
  }
  return '';
};

export default function FormacionAcademica({
  registros = [],
  onBack,
  onOpenDrawer,
  onAgregar,
  onEditar,
  onEliminar,
}) {
  const [filtro, setFiltro] = useState('Todos');
  const [modalNuevo, setModalNuevo] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const [errorDetalle, setErrorDetalle] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorModal, setErrorModal] = useState('');
  const [form, setForm] = useState(FORM_INICIAL);

  const filtrados =
    filtro === 'Todos'
      ? registros
      : registros.filter((r) => r.categoria === filtro);

  const abrirNuevo = () => {
    setEditandoId(null);
    setForm(FORM_INICIAL);
    setErrorModal('');
    setModalNuevo(true);
  };

  const abrirEdicion = (item) => {
    const textoFecha = item.fecha_obtencion || '';
    const idxSeparador = textoFecha.lastIndexOf(' • ');
    let periodo = textoFecha;
    let estatus = 'En curso';

    if (idxSeparador !== -1) {
      const posibleEstatus = textoFecha.slice(idxSeparador + 3).trim();
      if (ESTATUS_VALIDOS.includes(posibleEstatus)) {
        periodo = textoFecha.slice(0, idxSeparador).trim();
        estatus = posibleEstatus;
      }
    }

    setEditandoId(item.id);
    setForm({
      categoria: item.categoria || 'Universidad',
      titulo: item.titulo || '',
      institucion: item.institucion || '',
      fecha_obtencion: periodo,
      estatus,
      promedio: obtenerPromedioTexto(item),
      archivo: null,
    });
    setDetalle(null);
    setErrorDetalle('');
    setErrorModal('');
    setModalNuevo(true);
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
    setForm((prev) => ({ ...prev, archivo }));
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    setErrorModal('');

    const titulo = form.titulo.trim();
    const institucion = form.institucion.trim();
    const periodo = form.fecha_obtencion.trim();
    const promedioTexto = String(form.promedio ?? '').trim();

    if (!titulo || !institucion || !periodo) {
      setErrorModal('Completa la carrera, institución y periodo.');
      return;
    }

    let promedioNumerico = 0;
    if (promedioTexto !== '') {
      promedioNumerico = Number(promedioTexto);
      if (!Number.isFinite(promedioNumerico) || promedioNumerico < 0 || promedioNumerico > 100) {
        setErrorModal('Ingresa un promedio válido entre 0 y 100.');
        return;
      }
    }

    setGuardando(true);
    try {
      const payload = {
        seccion: 'academica',
        categoria: form.categoria,
        titulo,
        institucion,
        fecha_obtencion: `${periodo} • ${form.estatus}`,
        horas: promedioNumerico > 0 ? Math.round(promedioNumerico) : 0,
        descripcion: promedioNumerico > 0 ? String(promedioNumerico) : '',
      };

      if (editandoId) {
        await onEditar(editandoId, payload, form.archivo);
      } else {
        await onAgregar(payload, form.archivo);
      }

      setForm(FORM_INICIAL);
      setEditandoId(null);
      setModalNuevo(false);
    } catch (err) {
      setErrorModal(err.message || 'Ocurrió un error al guardar el estudio.');
    } finally {
      setGuardando(false);
    }
  };

  const confirmarBorrado = async () => {
    if (!detalle || eliminando) return;

    setEliminando(true);
    setErrorDetalle('');
    try {
      await onEliminar(detalle.id);
      setConfirmarEliminar(false);
      setDetalle(null);
    } catch (err) {
      setConfirmarEliminar(false);
      setErrorDetalle(err.message || 'No se pudo eliminar el registro.');
    } finally {
      setEliminando(false);
    }
  };

  const promedioDetalle = detalle ? obtenerPromedioTexto(detalle) : '';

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
            Formación Académica
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Historial escolar, grados y estudios profesionales.
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4">
          {NIVELES.map((nivel) => (
            <button
              key={nivel}
              type="button"
              onClick={() => setFiltro(nivel)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium shrink-0 transition cursor-pointer ${
                filtro === nivel
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {nivel}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900">Mis estudios</h2>
            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[11px] font-bold">
              {filtrados.length}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {filtrados.length === 0 ? (
            <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-200 text-center">
              <p className="text-xs text-slate-500">Sin registros académicos en este filtro.</p>
            </div>
          ) : (
            filtrados.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  setErrorDetalle('');
                  setDetalle(item);
                }}
                className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs flex items-center gap-3.5 hover:border-blue-200 transition cursor-pointer"
              >
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 mb-1">
                    {item.categoria}
                  </span>
                  <h3 className="text-xs font-bold text-slate-900 leading-snug">{item.titulo}</h3>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.institucion}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{item.fecha_obtencion}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </div>
            ))
          )}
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
                <span className="text-[11px] font-semibold text-indigo-600">{detalle.categoria}</span>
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

            <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 space-y-1">
              <p><strong>Periodo / Estatus:</strong> {detalle.fecha_obtencion}</p>
              {promedioDetalle && (
                <p><strong>Promedio / Puntaje:</strong> {promedioDetalle}</p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {detalle.archivo_url && (
                <button
                  type="button"
                  onClick={() => abrirUrlExterna(detalle.archivo_url)}
                  className="flex-1 h-10 bg-blue-50 text-blue-700 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>Documento</span>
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

      {modalNuevo && (
        <div className="absolute inset-0 z-50 bg-slate-900/50 flex items-end justify-center">
          <div className="w-full bg-white rounded-t-3xl p-6 shadow-2xl max-h-[90%] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                {editandoId ? 'Editar formación académica' : 'Agregar formación académica'}
              </h3>
              <button
                type="button"
                onClick={() => setModalNuevo(false)}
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

            <form onSubmit={handleGuardar} className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nivel</label>
                  <select
                    value={form.categoria}
                    onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  >
                    {NIVELES.filter((n) => n !== 'Todos').map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Estatus</label>
                  <select
                    value={form.estatus}
                    onChange={(e) => setForm({ ...form, estatus: e.target.value })}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  >
                    {ESTATUS_VALIDOS.map((est) => (
                      <option key={est} value={est}>{est}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Carrera o programa</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Ing. en Desarrollo de Software Multiplataforma"
                  value={form.titulo}
                  onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Institución</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Universidad Tecnológica de Coahuila"
                  value={form.institucion}
                  onChange={(e) => setForm({ ...form, institucion: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Periodo</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. 2024 - Actualidad"
                    value={form.fecha_obtencion}
                    onChange={(e) => setForm({ ...form, fecha_obtencion: e.target.value })}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Promedio (opcional)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    placeholder="Ej. 9.5"
                    value={form.promedio}
                    onChange={(e) => setForm({ ...form, promedio: e.target.value })}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kardex / Certificado (PDF o imagen)</label>
                <label className="w-full h-10 px-3 bg-slate-50 border border-dashed border-slate-300 rounded-xl flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
                  <Upload className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="truncate">
                    {form.archivo
                      ? form.archivo.name
                      : editandoId
                      ? 'Reemplazar archivo actual (opcional)...'
                      : 'Adjuntar respaldo (máx. 5 MB)...'}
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
                  ? 'Actualizar estudio'
                  : 'Guardar estudio'}
              </button>
            </form>
          </div>
        </div>
      )}

      <ModalConfirmacion
        abierto={confirmarEliminar}
        titulo="¿Eliminar estudio académico?"
        mensaje={`Se eliminará "${detalle?.titulo || 'este registro'}" de forma permanente, junto con su archivo adjunto si existe.`}
        cargando={eliminando}
        onConfirmar={confirmarBorrado}
        onCancelar={() => setConfirmarEliminar(false)}
      />
    </div>
  );
}