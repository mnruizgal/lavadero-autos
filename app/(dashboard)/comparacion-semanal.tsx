// Barras comparativas de ingresos: semana actual vs semana anterior
import { formatearMoneda } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
      <CardHeader><CardTitle>Ingresos: esta semana vs anterior</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-600">Esta semana</span>
            <span className="font-mono font-medium">{formatearMoneda(semanaActual)}</span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-sky-700" style={{ width: `${pctActual}%` }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-600">Semana anterior</span>
            <span className="font-mono font-medium">{formatearMoneda(semanaAnterior)}</span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-slate-400" style={{ width: `${pctAnterior}%` }} />
          </div>
        </div>
        <p className={`text-sm ${diff >= 0 ? "text-green-700" : "text-red-600"}`}>
          {diff >= 0 ? "▲" : "▼"} {formatearMoneda(Math.abs(diff))} ({diffPct}%) vs semana anterior
        </p>
      </CardContent>
    </Card>
  );
}
