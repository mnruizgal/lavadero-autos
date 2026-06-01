// Barras comparativas de ingresos: semana actual vs semana anterior
import { formatearMoneda } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";

export function ComparacionSemanal({
  semanaActual,
  semanaAnterior,
}: {
  semanaActual: number;
  semanaAnterior: number;
}) {
  const max = Math.max(semanaActual, semanaAnterior, 1);
  const pctActual = (semanaActual / max) * 100;
  const pctAnterior = (semanaAnterior / max) * 100;
  const diff = semanaActual - semanaAnterior;
  const diffPct = semanaAnterior > 0 ? ((diff / semanaAnterior) * 100).toFixed(1) : "—";

  return (
    <Card>
      <CardHeader><CardTitle>Comparación semanal</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-600 font-medium">Esta semana</span>
            <span className="font-mono font-semibold text-slate-900">{formatearMoneda(semanaActual)}</span>
          </div>
          <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-600 to-sky-700 rounded-full transition-all duration-500"
              style={{ width: `${pctActual}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-600 font-medium">Semana anterior</span>
            <span className="font-mono font-semibold text-slate-900">{formatearMoneda(semanaAnterior)}</span>
          </div>
          <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-slate-300 rounded-full transition-all duration-500"
              style={{ width: `${pctAnterior}%` }}
            />
          </div>
        </div>

        {/* Diff indicator */}
        <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${diff >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
          {diff >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          <span>{formatearMoneda(Math.abs(diff))} ({diffPct}%) vs semana anterior</span>
        </div>
      </CardContent>
    </Card>
  );
}
