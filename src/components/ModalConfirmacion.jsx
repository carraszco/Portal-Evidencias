import { AlertTriangle } from 'lucide-react';

export default function ModalConfirmacion({
  abierto,
  titulo = '¿Eliminar registro?',
  mensaje = 'Esta acción no se puede deshacer y eliminará también el archivo adjunto si existe.',
  textoConfirmar = 'Eliminar',
  textoCancelar = 'Cancelar',
  cargando = false,
  onConfirmar,
  onCancelar,
}) {
  if (!abierto) return null;

  return (
    <div className="fixed inset-0 sm:absolute z-[70] flex items-center justify-center p-5">
      {/* Fondo oscuro */}
      <div
        onClick={cargando ? undefined : onCancelar}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-[1px]"
      />

      {/* Tarjeta del modal */}
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-[330px] bg-white rounded-2xl border border-slate-200 p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 leading-snug">
              {titulo}
            </h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              {mensaje}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            disabled={cargando}
            onClick={onCancelar}
            className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 disabled:opacity-50 transition cursor-pointer"
          >
            {textoCancelar}
          </button>

          <button
            type="button"
            disabled={cargando}
            onClick={onConfirmar}
            className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-60 transition cursor-pointer"
          >
            {cargando ? 'Eliminando...' : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}