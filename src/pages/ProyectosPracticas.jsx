import { useState } from 'react';
import {
  ArrowLeft,
  Menu,
  FolderGit2,
  ExternalLink,
  Plus,
  X,
  Upload,
  Trash2,
  FileText,
  Pencil,
} from 'lucide-react';
import ModalConfirmacion from '../components/ModalConfirmacion';
import {
  abrirUrlExterna,
  normalizarUrlExterna,
  validarArchivoAdjunto,
} from '../utils/archivosYEnlaces';

const TIPOS = ['Todos', 'Desarrollo Web', 'Móvil / Escritorio', 'Prácticas', 'Investigación'];

const FORM_INICIAL = {
  categoria: 'Desarrollo Web',
  titulo: '',
  institucion: '',
  tecnologias: '',
  fecha_obtencion: '',
  enlace: '',
  descripcion: '',
  archivo: null,
};

export default function ProyectosPracticas({
  proyectos = [],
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
      ? proyectos
      : proyectos.filter((p) => p.categoria === filtro);

  const abrirNuevo = () => {
    setEditandoId(null);
    setForm(FORM_INICIAL);
    setErrorModal('');
    setModalNuevo(true);
  };

  const abrirEdicion = (item) => {
    setEditandoId(item.id);
    setForm({
      categoria: item.categoria || 'Desarrollo Web',
      titulo: item.titulo || '',
      institucion: item.institucion || '',
      tecnologias: item.tecnologias || item.institucion || '',
      fecha_obtencion: item.fecha_obtencion || '',
      enlace: item.enlace || '',
      descripcion: item.descripcion || '',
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
    const tecnologias = form.tecnologias.trim();
    const fecha = form.fecha_obtencion.trim();

    if (!titulo || !tecnologias || !fecha) {
      setErrorModal('Completa el nombre del proyecto, tecnologías y fecha.');
      return;
    }

    setGuardando(true);
    try {
      const payload = {
        seccion: 'proyectos',
        categoria: form.categoria,
        titulo,
        institucion: form.institucion.trim() || tecnologias,
        tecnologias,
        fecha_obtencion: fecha,
        enlace: normalizarUrlExterna(form.enlace),
        descripcion: form.descripcion.trim(),
        horas: 0,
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
      setErrorModal(err.message || 'Ocurrió un error al guardar el proyecto.');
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
      setErrorDetalle(err.message || 'No se pudo eliminar el proyecto.');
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
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Proyectos/Prácticas</h1>
          <p className="text-xs text-slate-500 mt-1">
            Sistemas desarrollados, prototipos y estadías técnicas.
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4">
          {TIPOS.map((tipo) => (
            <button
              key={tipo}
              type="button"
              onClick={() => setFiltro(tipo)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium shrink-0 transition cursor-pointer ${
                filtro === tipo
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tipo}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filtrados.length === 0 ? (
            <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-200 text-center">
              <p className="text-xs text-slate-500">Aún no hay proyectos en esta categoría.</p>
            </div>
          ) : (
            filtrados.map((item) => {
              const tags = (item.tecnologias || item.institucion || '')
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean);

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setErrorDetalle('');
                    setDetalle(item);
                  }}
                  className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs hover:border-blue-200 transition cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                      <FolderGit2 className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xs font-bold text-slate-900 truncate">{item.titulo}</h3>
                        <span className="text-[10px] text-slate-400 shrink-0">{item.fecha_obtencion}</span>
                      </div>
                      {item.descripcion && (
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">{item.descripcion}</p>
                      )}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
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
                <span className="text-[11px] font-semibold text-violet-600">{detalle.categoria}</span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">{detalle.titulo}</h3>
                <p className="text-xs text-slate-400">{detalle.fecha_obtencion}</p>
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

            {detalle.descripcion && (
              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl leading-relaxed">
                {detalle.descripcion}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {detalle.enlace && (
                <button
                  type="button"
                  onClick={() => abrirUrlExterna(detalle.enlace)}
                  className="flex-1 h-10 bg-slate-900 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Demo / Repo</span>
                </button>
              )}
              {detalle.archivo_url && (
                <button
                  type="button"
                  onClick={() => abrirUrlExterna(detalle.archivo_url)}
                  className="flex-1 h-10 bg-blue-50 text-blue-700 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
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
                {editandoId ? 'Editar proyecto' : 'Registrar proyecto'}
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo</label>
                  <select
                    value={form.categoria}
                    onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  >
                    {TIPOS.filter((t) => t !== 'Todos').map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Nov 2026"
                    value={form.fecha_obtencion}
                    onChange={(e) => setForm({ ...form, fecha_obtencion: e.target.value })}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre del proyecto</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. NovaStock - Control de Inventarios"
                  value={form.titulo}
                  onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tecnologías (separadas por coma)</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. C#, ASP.NET Core, SQL Server"
                  value={form.tecnologias}
                  onChange={(e) => setForm({ ...form, tecnologias: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Descripción breve</label>
                <textarea
                  rows={2}
                  placeholder="Describe el objetivo y resultados del proyecto..."
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Enlace GitHub / Demo (opcional)</label>
                <input
                  type="text"
                  placeholder="https://github.com/..."
                  value={form.enlace}
                  onChange={(e) => setForm({ ...form, enlace: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Memoria / Reporte PDF (opcional)</label>
                <label className="w-full h-10 px-3 bg-slate-50 border border-dashed border-slate-300 rounded-xl flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
                  <Upload className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="truncate">
                    {form.archivo
                      ? form.archivo.name
                      : editandoId
                      ? 'Reemplazar documento actual (opcional)...'
                      : 'Adjuntar documento (máx. 5 MB)...'}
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
                  ? 'Actualizar proyecto'
                  : 'Guardar proyecto'}
              </button>
            </form>
          </div>
        </div>
      )}

      <ModalConfirmacion
        abierto={confirmarEliminar}
        titulo="¿Eliminar proyecto?"
        mensaje={`Se eliminará "${detalle?.titulo || 'este proyecto'}" de forma permanente, junto con su documento adjunto si existe.`}
        cargando={eliminando}
        onConfirmar={confirmarBorrado}
        onCancelar={() => setConfirmarEliminar(false)}
      />
    </div>
  );
}