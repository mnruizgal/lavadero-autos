// Detalle de cliente: historial de trabajos
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatearMoneda, formatearFecha, formatearHora, linkWhatsApp } from "@/lib/utils";
import { ETIQUETAS_METODO_PAGO, ETIQUETAS_ESTADO_TRABAJO } from "@/lib/constants";
import { Phone, Car } from "lucide-react";
import type { Trabajo, Servicio } from "@/lib/types";

export default async function ClienteDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const nombreCliente = decodeURIComponent(id);
  const supabase = await createClient();

  const [trabajosRes, servRes] = await Promise.all([
    supabase
      .from("trabajos")
      .select("*")
      .eq("nombre_cliente", nombreCliente)
      .order("fecha", { ascending: false })
      .order("hora", { ascending: false }),
    supabase.from("servicios").select("id, nombre"),
  ]);

  const trabajos = (trabajosRes.data ?? []) as Trabajo[];
  if (trabajos.length === 0) notFound();

  const servicios = (servRes.data ?? []) as Pick<Servicio, "id" | "nombre">[];
  const nombreServicio = (sid: string) => servicios.find(s => s.id === sid)?.nombre ?? "—";

  // Datos del cliente desde el trabajo más reciente
  const ultimo = trabajos[0];
  const telefono = ultimo.telefono_cliente;
  const modelo = ultimo.modelo_vehiculo;
  const totalGastado = trabajos.reduce((sum, t) => sum + Number(t.precio_cobrado), 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">{nombreCliente}</h1>
        <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
          {telefono && (
            <a
              href={linkWhatsApp(telefono)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-green-700 hover:underline cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              {telefono}
            </a>
          )}
          {modelo && (
            <span className="inline-flex items-center gap-1">
              <Car className="w-3.5 h-3.5" />
              {modelo}
            </span>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-sm font-medium text-slate-500">Trabajos totales</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-mono font-bold">{trabajos.length}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm font-medium text-slate-500">Total gastado</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-mono font-bold text-emerald-700">{formatearMoneda(totalGastado)}</p></CardContent>
        </Card>
      </div>

      <div>
        <h2 className="font-mono text-lg font-semibold mb-3">Historial de trabajos</h2>
        <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-200 text-left text-sm text-slate-600">
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Servicio</th>
                <th className="px-4 py-3">Vehículo</th>
                <th className="px-4 py-3">Pago</th>
                <th className="px-4 py-3 text-right">Precio</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {trabajos.map(t => (
                <tr key={t.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                  <td className="px-4 py-3">{formatearFecha(t.fecha)}</td>
                  <td className="px-4 py-3 font-medium">{nombreServicio(t.servicio_id)}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {t.tipo_vehiculo}
                    {t.patente && ` · ${t.patente}`}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{ETIQUETAS_METODO_PAGO[t.metodo_pago]}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatearMoneda(Number(t.precio_cobrado))}</td>
                  <td className="px-4 py-3">
                    <Badge variant={t.estado === "entregado" ? "success" : "default"}>
                      {ETIQUETAS_ESTADO_TRABAJO[t.estado]}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
