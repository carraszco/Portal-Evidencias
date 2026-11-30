import { useState } from 'react';
import {
  ArrowLeft,
  Menu,
  Code2,
  Plus,
  X,
  Trash2,
  Pencil,
} from 'lucide-react';
import ModalConfirmacion from '../components/ModalConfirmacion';

const GRUPOS = ['Todas', 'Técnicas', 'Blandas', 'Idiomas'];

const NIVEL_A_PORCENTAJE = {
  Básico: 40,
  Intermedio: 65,
  Avanzado: 85,
  Experto: 98,
};

const porcentajeANivel = (valor) => {
  const num = Number(valor || 0);
  if (num < 50) return 'Básico';
  if (num < 75) return 'Intermedio';
  if (num < 90) return 'Avanzado';
  return 'Experto';
};

const FORM_INICIAL = {
  categoria: 'Técnicas',
  titulo: '',
  nivelTexto: 'Avanzado',
  porcentaje: 85,
};

export default function Habilidades({
  habilidades = [],
  onBack,
  onOpenDrawer,
  onAgregar,
  onEditar,
  onEliminar,
}) {
  const [filtro, setFiltro] = useState('Todas');
  const [modalNuevo, setModalNuevo] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [habilidadAEliminar, setHabilidadAEliminar] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorModal, setErrorModal] = useState('');
  const [errorLista, setErrorLista] = useState('');
  const [form, setForm] = useState(FORM_INICIAL);

  const filtradas =
    filtro === 'Todas'
      ? habilidades
      : habilidades.filter((h) => h.categoria === filtro);

  const abrirNuevo = () => {
    setEditandoId(null);
    setForm(FORM_INICIAL);
    setErrorModal('');
    setModalNuevo(true);
  };

  const abrirEdicion = (item) => {
    const porcentaje = Number(item.horas || 85);
    setEditandoId(item.id);
    setForm({
      categoria: item.categoria || 'Técnicas',
      titulo: item.titulo || '',
      nivelTexto: item.institucion || porcentajeANivel(porcentaje),
      porcentaje,
    });
    setErrorModal('');
    setModalNuevo(true);
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    setErrorModal('');

    const titulo = form.titulo.trim();
    if (!titulo) {
      setErrorModal('Escribe el nombre de la habilidad o herramienta.');
      return;
    }

    const porcentajeFinal = Math.min(100, Math.max(10, Number(form.porcentaje || 75)));

    setGuardando(true);
    try {
      const payload = {
        seccion: 'habilidades',
        categoria: form.categoria,
        titulo,
        institucion: form.nivelTexto,
        fecha_obtencion: form.nivelTexto,
        horas: porcentajeFinal,
      };

      if (editandoId) {
        await onEditar(editandoId, payload);
      } else {
        await onAgregar(payload);
      }

      setForm(FORM_INICIAL);
      setEditandoId(null);
      setModalNuevo(false);
    } catch (err) {
      setErrorModal(err.message || 'Ocurrió un error al guardar la habilidad.');
    } finally {
      setGuardando(false);
    }
  };

  const confirmarBorrado = async () => {
    if (!habilidadAEliminar || eliminando) return;

    setEliminando(true);
    setErrorLista('');
    try {
      await onEliminar(habilidadAEliminar.id);
      setHabilidadAEliminar(null);
    } catch (err) {
      setHabilidadAEliminar(null);
      setErrorLista(err.message || 'No se pudo eliminar la habilidad.');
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
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Habilidades</h1>
          <p className="text-xs text-slate-500 mt-1">
            Competencias técnicas, personales e idiomas.
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4">
          {GRUPOS.map((grupo) => (
            <button
              key={grupo}
              type="button"
              onClick={() => setFiltro(grupo)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium shrink-0 transition cursor-pointer ${
                filtro === grupo
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {grupo}
            </button>
          ))}
        </div>

        {errorLista && (
          <div className="mb-3 p-2.5 rounded-xl bg-red-50 border border-red-200 text-[11px] text-red-600">
            {errorLista}
          </div>
        )}

        <div className="space-y-2.5">
          {filtradas.length === 0 ? (
            <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-200 text-center">
              <p className="text-xs text-slate-500">Sin habilidades en esta categoría.</p>
            </div>
          ) : (
            filtradas.map((item) => {
              const dominio = Math.min(100, Math.max(10, Number(item.horas || 75)));
              return (
                <div
                  key={item.id}
                  className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Code2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold text-slate-900 truncate">{item.titulo}</h3>
                        <p className="text-[10px] text-slate-400">
                          {item.categoria} • {item.institucion}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => abrirEdicion(item)}
                        className="text-slate-400 hover:text-blue-600 p-1 cursor-pointer"
                        title="Editar habilidad"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={eliminando}
                        onClick={() => {
                          setErrorLista('');
                          setHabilidadAEliminar(item);
                        }}
                        className="text-slate-300 hover:text-red-500 disabled:opacity-40 p-1 cursor-pointer"
                        title="Eliminar habilidad"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{ width: `${dominio}%` }}
                    />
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

      {modalNuevo && (
        <div className="absolute inset-0 z-50 bg-slate-900/50 flex items-end justify-center">
          <div className="w-full bg-white rounded-t-3xl p-6 shadow-2xl max-h-[90%] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                {editandoId ? 'Editar habilidad' : 'Agregar habilidad'}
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
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Categoría</label>
                <select
                  value={form.categoria}
                  onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                >
                  {GRUPOS.filter((g) => g !== 'Todas').map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Habilidad o herramienta</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. C# / .NET, SQL Server, Inglés B2"
                  value={form.titulo}
                  onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nivel</label>
                  <select
                    value={form.nivelTexto}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        nivelTexto: e.target.value,
                        porcentaje: NIVEL_A_PORCENTAJE[e.target.value] || 75,
                      })
                    }
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  >
                    <option value="Básico">Básico</option>
                    <option value="Intermedio">Intermedio</option>
                    <option value="Avanzado">Avanzado</option>
                    <option value="Experto">Experto</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Dominio (%)</label>
                  <input
                    type="number"
                    min="10"
                    max="100"
                    value={form.porcentaje}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm({
                        ...form,
                        porcentaje: val,
                        nivelTexto: val ? porcentajeANivel(val) : form.nivelTexto,
                      });
                    }}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={guardando}
                className="w-full h-11 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white font-semibold text-xs rounded-xl cursor-pointer"
              >
                {guardando
                  ? 'Guardando...'
                  : editandoId
                  ? 'Actualizar habilidad'
                  : 'Guardar habilidad'}
              </button>
            </form>
          </div>
        </div>
      )}

      <ModalConfirmacion
        abierto={Boolean(habilidadAEliminar)}
        titulo="¿Eliminar habilidad?"
        mensaje={`Se eliminará "${habilidadAEliminar?.titulo || 'esta habilidad'}" de tu perfil de forma permanente.`}
        cargando={eliminando}
        onConfirmar={confirmarBorrado}
        onCancelar={() => setHabilidadAEliminar(null)}
      />
    </div>
  );
}