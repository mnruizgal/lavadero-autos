// Dashboard: vehículos hoy, ingresos por método, alerta de listos sin entregar,
// servicio top del mes, comparación semanal
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatearMoneda, formatearHora, fechaHoyAR } from "@/lib/utils";
import {
  ETIQUETAS_METODO_PAGO,
  METODOS_PAGO,
  type MetodoPago,
} from "@/lib/constants";
import { ComparacionSemanal } from "./comparacion-semanal";
import { TriangleAlert, Car, TrendingUp, Star } from "lucide-react";
import type { Trabajo, Servicio } from "@/lib/types";

// Parsea YYYY-MM-DD como fecha local (sin desfase UTC)
function parseFechaLocal(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function fmtLocal(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function rangoSemana(offset: number = 0) {
  const hoy = parseFechaLocal(fechaHoyAR());
  const dia = hoy.getDay() === 0 ? 6 : hoy.getDay() - 1;
  const lunes = new Date(hoy);
  lunes.setDate(hoy.getDate() - dia - offset * 7);
  const domingo = new Date(lunes);
  domingo.setDate(lunes.getDate() + 6);
  return { desde: fmtLocal(lunes), hasta: fmtLocal(domingo) };
}

function inicioDeMes() {
  const hoy = parseFechaLocal(fechaHoyAR());
  return fmtLocal(new Date(hoy.getFullYear(), hoy.getMonth(), 1));
}

export default async function DashboardPage() {
  const hoy = fechaHoyAR();
  const semActual = rangoSemana(0);
  const semAnterior = rangoSemana(1);
  const inicioMes = inicioDeMes();

  const supabase = await createClient();

  const [trabHoy, listosSinEntregar, trabSemActual, trabSemAnterior, trabMes, servicios] =
    await Promise.all([
      supabase.from("trabajos").select("*").eq("fecha", hoy),
      supabase.from("trabajos").select("*").eq("estado", "listo").order("hora"),
      supabase.from("trabajos").select("precio_cobrado,metodo_pago,fecha")
        .gte("fecha", semActual.desde).lte("fecha", semActual.hasta).neq("metodo_pago", "cuenta"),
      supabase.from("trabajos").select("precio_cobrado,metodo_pago,fecha")
        .gte("fecha", semAnterior.desde).lte("fecha", semAnterior.hasta).neq("metodo_pago", "cuenta"),
      supabase.from("trabajos").select("servicio_id").gte("fecha", inicioMes).lte("fecha", hoy),
      supabase.from("servicios").select("id,nombre"),
    ]);

  const trabajosHoy = (trabHoy.data ?? []) as Trabajo[];
  const listos = (listosSinEntregar.data ?? []) as Trabajo[];
  const sumar = (rows: { precio_cobrado: number }[]) =>
    rows.reduce((s, r) => s + Number(r.precio_cobrado), 0);
  const totalSemActual = sumar((trabSemActual.data ?? []) as { precio_cobrado: number }[]);
  const totalSemAnterior = sumar((trabSemAnterior.data ?? []) as { precio_cobrado: number }[]);

  // Servicio más registrado del mes
  const conteoServ = new Map<string, number>();
  for (const t of (trabMes.data ?? []) as { servicio_id: string }[]) {
    conteoServ.set(t.servicio_id, (conteoServ.get(t.servicio_id) ?? 0) + 1);
  }
  let topServId = "";
  let topServCount = 0;
  for (const [id, count] of conteoServ) {
    if (count > topServCount) { topServId = id; topServCount = count; }
  }
  const servs = (servicios.data ?? []) as Pick<Servicio, "id" | "nombre">[];
  const topServNombre = servs.find(s => s.id === topServId)?.nombre ?? "—";

  // Ingresos hoy por método
  const ingresosPorMetodo: Record<MetodoPago, number> = {
    efectivo: 0, transferencia: 0, debito: 0, credito: 0, cuenta: 0,
  };
  for (const t of trabajosHoy) {
    if (t.metodo_pago !== "cuenta") ingresosPorMetodo[t.metodo_pago] += Number(t.precio_cobrado);
  }
  const totalIngresosHoy = Object.values(ingresosPorMetodo).reduce((a, b) => a + b, 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-0.5">Resumen del día</p>
      </div>

      {/* Metric cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="relative overflow-hidden">
          <div className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
            <Car className="w-5 h-5 text-sky-700" />
          </div>
          <CardHeader><CardTitle className="text-sm font-medium text-slate-500">Vehículos hoy</CardTitle></CardHeader>
          <CardContent><p className="text-4xl font-mono font-bold text-slate-900">{trabajosHoy.length}</p></CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
            <Star className="w-5 h-5 text-amber-600" />
          </div>
          <CardHeader><CardTitle className="text-sm font-medium text-slate-500">Servicio del mes</CardTitle></CardHeader>
          <CardContent>
            <p className="text-xl font-semibold text-slate-900">{topServNombre}</p>
            <p className="text-sm text-slate-500">{topServCount} trabajos</p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden">
          <div className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
          </div>
          <CardHeader><CardTitle className="text-sm font-medium text-slate-500">Ingresos hoy</CardTitle></CardHeader>
          <CardContent>
            <p className="text-3xl font-mono font-bold text-emerald-700">
              {formatearMoneda(totalIngresosHoy)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Ingresos por método */}
      <Card>
        <CardHeader><CardTitle>Ingresos hoy por método</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {METODOS_PAGO.filter(m => m !== "cuenta").map(m => (
            <div key={m} className="p-3 rounded-lg bg-slate-50 border border-slate-100">
              <p className="text-xs text-slate-500 mb-1">{ETIQUETAS_METODO_PAGO[m]}</p>
              <p className="font-mono font-semibold text-slate-900">{formatearMoneda(ingresosPorMetodo[m])}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Alerta: listos sin entregar */}
      {listos.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/50">
          <CardHeader>
            <CardTitle className="text-amber-800 flex items-center gap-2">
              <TriangleAlert className="size-5" /> Listos sin entregar
              <Badge variant="warning" className="ml-auto">{listos.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {listos.map(t => (
              <Link
                key={t.id}
                href={`/trabajos/${t.id}`}
                className="flex items-center justify-between p-3 bg-white rounded-lg border border-amber-100 hover:border-amber-300 hover:shadow-sm transition-all duration-200 cursor-pointer"
              >
                <div>
                  <p className="font-medium text-slate-900">{t.tipo_vehiculo} {t.patente && `· ${t.patente}`}</p>
                  <p className="text-xs text-slate-500">{formatearHora(t.hora)}</p>
                </div>
                <Badge variant="info">Listo</Badge>
              </Link>
            ))}
          </CardContent>
        </Card>
      )}

      <ComparacionSemanal semanaActual={totalSemActual} semanaAnterior={totalSemAnterior} />
    </div>
  );
}
