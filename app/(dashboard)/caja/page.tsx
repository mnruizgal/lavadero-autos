// Vista de caja: ingresos por método, cobros de cuentas, gastos, ganancia neta y cierre
import { createClient } from "@/lib/supabase/server";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatearMoneda, formatearFecha } from "@/lib/utils";
import {
  ETIQUETAS_METODO_PAGO,
  METODOS_PAGO,
  type MetodoPago,
} from "@/lib/constants";
import { NuevoGastoForm } from "./nuevo-gasto-form";
import { CierreCaja } from "./cierre-caja";
import type { Trabajo, Gasto, MovimientoCuenta } from "@/lib/types";
import { fechaHoyAR } from "@/lib/utils";

export default async function CajaPage({
  searchParams,
}: {
  searchParams: Promise<{ desde?: string; hasta?: string }>;
}) {
  const sp = await searchParams;
  const desde = sp.desde ?? fechaHoyAR();
  const hasta = sp.hasta ?? fechaHoyAR();
  const supabase = await createClient();

  const [trabRes, gastosRes, cobrosRes] = await Promise.all([
    supabase.from("trabajos").select("*").gte("fecha", desde).lte("fecha", hasta),
    supabase.from("gastos").select("*").gte("fecha", desde).lte("fecha", hasta).order("fecha", { ascending: false }),
    supabase.from("movimientos_cuenta").select("*").eq("tipo", "pago").gte("fecha", desde).lte("fecha", hasta),
  ]);

  const trabajos = (trabRes.data ?? []) as Trabajo[];
  const gastos = (gastosRes.data ?? []) as Gasto[];
  const cobros = (cobrosRes.data ?? []) as MovimientoCuenta[];

  // Ingresos por método (excluye 'cuenta' porque ese se cobra cuando paga el cliente)
  const totalesPorMetodo: Record<MetodoPago, number> = {
    efectivo: 0, transferencia: 0, debito: 0, credito: 0, cuenta: 0,
  };
  for (const t of trabajos) {
    if (t.metodo_pago !== "cuenta") {
      totalesPorMetodo[t.metodo_pago] += Number(t.precio_cobrado);
    }
  }

  const totalCobrosCuenta = cobros.reduce((s, c) => s + Number(c.monto), 0);
  const totalIngresosTrabajos = Object.entries(totalesPorMetodo)
    .filter(([k]) => k !== "cuenta")
    .reduce((s, [, v]) => s + v, 0);
  const totalIngresos = totalIngresosTrabajos + totalCobrosCuenta;
  const totalGastos = gastos.reduce((s, g) => s + Number(g.monto), 0);
  const ganancia = totalIngresos - totalGastos;
  const efectivoEsperado = totalesPorMetodo.efectivo;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Caja</h1>
        <p className="text-sm text-slate-500 mt-0.5">Control de ingresos, gastos y cierre</p>
      </div>

      <form className="flex items-end gap-2 flex-wrap">
        <div className="flex flex-col gap-2">
          <Label htmlFor="desde">Desde</Label>
          <Input id="desde" name="desde" type="date" defaultValue={desde} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="hasta">Hasta</Label>
          <Input id="hasta" name="hasta" type="date" defaultValue={hasta} />
        </div>
        <Button type="submit" variant="outline">Ver</Button>
      </form>

      <div className="grid sm:grid-cols-3 gap-4">
        <Card><CardHeader><CardTitle>Ingresos</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-mono text-green-700">{formatearMoneda(totalIngresos)}</p></CardContent>
        </Card>
        <Card><CardHeader><CardTitle>Gastos</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-mono text-red-600">{formatearMoneda(totalGastos)}</p></CardContent>
        </Card>
        <Card><CardHeader><CardTitle>Ganancia neta</CardTitle></CardHeader>
          <CardContent><p className={`text-3xl font-mono ${ganancia >= 0 ? "text-green-700" : "text-red-600"}`}>
            {formatearMoneda(ganancia)}
          </p></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Ingresos por método de pago</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {METODOS_PAGO.filter(m => m !== "cuenta").map(m => (
            <div key={m}>
              <p className="text-xs text-slate-500">{ETIQUETAS_METODO_PAGO[m]}</p>
              <p className="font-mono">{formatearMoneda(totalesPorMetodo[m])}</p>
            </div>
          ))}
          <div>
            <p className="text-xs text-slate-500">Cobros de cuentas</p>
            <p className="font-mono">{formatearMoneda(totalCobrosCuenta)}</p>
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="font-mono text-lg font-semibold mb-3">Gastos</h2>
        <NuevoGastoForm fecha={desde} />
        <div className="mt-4 overflow-x-auto bg-white rounded-xl border border-slate-200">
          <table className="w-full min-w-[500px]">
            <thead>
              <tr className="border-b border-slate-200 text-left text-sm text-slate-600">
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Descripción</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3 text-right">Monto</th>
              </tr>
            </thead>
            <tbody>
              {gastos.map(g => (
                <tr key={g.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                  <td className="px-4 py-3">{formatearFecha(g.fecha)}</td>
                  <td className="px-4 py-3">{g.descripcion}</td>
                  <td className="px-4 py-3"><Badge>{g.categoria}</Badge></td>
                  <td className="px-4 py-3 text-right font-mono text-red-600">{formatearMoneda(Number(g.monto))}</td>
                </tr>
              ))}
              {gastos.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500">Sin gastos.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {desde === hasta && <CierreCaja efectivoEsperado={efectivoEsperado} />}
    </div>
  );
}
