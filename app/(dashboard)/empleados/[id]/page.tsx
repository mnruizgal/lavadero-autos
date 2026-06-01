// Detalle de empleado: trabajos del período + pagos + saldo
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatearMoneda, formatearFecha, fechaHoyAR } from "@/lib/utils";
import { SelectorPeriodo } from "./selector-periodo";
import { RegistrarPagoForm } from "./registrar-pago-form";
import type { Empleado, Trabajo, PagoEmpleado, Servicio } from "@/lib/types";

function inicioDeMes() {
  const hoy = fechaHoyAR();
  const [y, m] = hoy.split("-").map(Number);
  return `${y}-${String(m).padStart(2, "0")}-01`;
}

export default async function EmpleadoDetallePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ desde?: string; hasta?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const desde = sp.desde ?? inicioDeMes();
  const hasta = sp.hasta ?? fechaHoyAR();

  const supabase = await createClient();

  const [emp, trabajosRes, pagosRes, servRes] = await Promise.all([
    supabase.from("empleados").select("*").eq("id", id).single(),
    supabase
      .from("trabajos")
      .select("*")
      .eq("empleado_id", id)
      .gte("fecha", desde)
      .lte("fecha", hasta)
      .order("fecha", { ascending: false }),
    supabase
      .from("pagos_empleados")
      .select("*")
      .eq("empleado_id", id)
      .gte("fecha", desde)
      .lte("fecha", hasta)
      .order("fecha", { ascending: false }),
    supabase.from("servicios").select("id,nombre"),
  ]);

  if (emp.error || !emp.data) notFound();

  const empleado = emp.data as Empleado;
  const trabajos = (trabajosRes.data ?? []) as Trabajo[];
  const pagos = (pagosRes.data ?? []) as PagoEmpleado[];
  const servicios = (servRes.data ?? []) as Pick<Servicio, "id" | "nombre">[];
  const nombreServicio = (sid: string) => servicios.find(s => s.id === sid)?.nombre ?? "—";

  const totalPagado = pagos.reduce((sum, p) => sum + Number(p.monto), 0);
  const saldoPeriodo = Number(empleado.sueldo) - totalPagado;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">{empleado.nombre}</h1>
        <p className="text-slate-600">{empleado.telefono ?? "Sin teléfono"}</p>
      </div>

      <SelectorPeriodo desde={desde} hasta={hasta} />

      <div className="grid sm:grid-cols-3 gap-4">
        <Card><CardHeader><CardTitle>Trabajos del período</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-mono">{trabajos.length}</p></CardContent>
        </Card>
        <Card><CardHeader><CardTitle>Total pagado</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-mono">{formatearMoneda(totalPagado)}</p></CardContent>
        </Card>
        <Card><CardHeader><CardTitle>Saldo del período</CardTitle></CardHeader>
          <CardContent>
            <p className={`text-3xl font-mono ${saldoPeriodo > 0 ? "text-amber-600" : "text-green-600"}`}>
              {formatearMoneda(saldoPeriodo)}
            </p>
            <p className="text-xs text-slate-500 mt-1">Sueldo acordado: {formatearMoneda(empleado.sueldo)}</p>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="font-mono text-lg font-semibold mb-3">Pagos</h2>
        <RegistrarPagoForm empleadoId={empleado.id} />
        <div className="mt-4 overflow-x-auto bg-white rounded-xl border border-slate-200">
          <table className="w-full min-w-[500px]">
            <thead>
              <tr className="border-b border-slate-200 text-left text-sm text-slate-600">
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Monto</th>
                <th className="px-4 py-3">Descripción</th>
              </tr>
            </thead>
            <tbody>
              {pagos.map(p => (
                <tr key={p.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                  <td className="px-4 py-3">{formatearFecha(p.fecha)}</td>
                  <td className="px-4 py-3 font-mono">{formatearMoneda(Number(p.monto))}</td>
                  <td className="px-4 py-3 text-slate-600">{p.descripcion ?? "—"}</td>
                </tr>
              ))}
              {pagos.length === 0 && (
                <tr><td colSpan={3} className="px-4 py-8 text-center text-slate-500">Sin pagos en el período.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="font-mono text-lg font-semibold mb-3">Trabajos realizados</h2>
        <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
          <table className="w-full min-w-[500px]">
            <thead>
              <tr className="border-b border-slate-200 text-left text-sm text-slate-600">
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Servicio</th>
                <th className="px-4 py-3">Vehículo</th>
                <th className="px-4 py-3">Patente</th>
              </tr>
            </thead>
            <tbody>
              {trabajos.map(t => (
                <tr key={t.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                  <td className="px-4 py-3">{formatearFecha(t.fecha)}</td>
                  <td className="px-4 py-3">{nombreServicio(t.servicio_id)}</td>
                  <td className="px-4 py-3">{t.tipo_vehiculo}</td>
                  <td className="px-4 py-3">{t.patente ?? "—"}</td>
                </tr>
              ))}
              {trabajos.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500">Sin trabajos en el período.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
