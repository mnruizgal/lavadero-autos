// Resumen de totales por método de pago al pie de la lista
import { formatearMoneda } from "@/lib/utils";
import { ETIQUETAS_METODO_PAGO, METODOS_PAGO, type MetodoPago } from "@/lib/constants";
import type { Trabajo } from "@/lib/types";

export function TotalesPie({ trabajos }: { trabajos: Trabajo[] }) {
  const totales: Record<MetodoPago, number> = {
    efectivo: 0,
    transferencia: 0,
    debito: 0,
    credito: 0,
    cuenta: 0,
  };
  for (const t of trabajos) {
    totales[t.metodo_pago] += Number(t.precio_cobrado);
  }
  const total = Object.values(totales).reduce((a, b) => a + b, 0);

  return (
    <div className="bg-slate-900 text-white rounded-xl p-4">
      <h3 className="font-mono text-sm uppercase tracking-wide text-slate-400 mb-3">Totales del día</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {METODOS_PAGO.map(m => (
          <div key={m}>
            <p className="text-xs text-slate-400">{ETIQUETAS_METODO_PAGO[m]}</p>
            <p className="font-mono">{formatearMoneda(totales[m])}</p>
          </div>
        ))}
        <div className="col-span-2 sm:col-span-3 border-t border-slate-700 pt-2 mt-1">
          <p className="text-xs text-slate-400">Total</p>
          <p className="font-mono text-lg">{formatearMoneda(total)}</p>
        </div>
      </div>
    </div>
  );
}
