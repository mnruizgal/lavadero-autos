// Detalle de trabajo (solo lectura + botón eliminar)
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatearMoneda, formatearFecha, formatearHora, linkWhatsApp } from "@/lib/utils";
import {
  ETIQUETAS_ESTADO_TRABAJO,
  ETIQUETAS_METODO_PAGO,
} from "@/lib/constants";
import { EliminarBoton } from "./eliminar-boton";
import { Phone } from "lucide-react";
import type { Trabajo, Servicio, Empleado } from "@/lib/types";

export default async function TrabajoDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: trabajo, error } = await supabase
    .from("trabajos")
    .select("*")
    .eq("id", id)
    .single();
  if (error || !trabajo) notFound();

  const t = trabajo as Trabajo;

  const [servRes, empRes] = await Promise.all([
    supabase.from("servicios").select("nombre").eq("id", t.servicio_id).single(),
    t.empleado_id
      ? supabase.from("empleados").select("nombre").eq("id", t.empleado_id).single()
      : Promise.resolve({ data: null }),
  ]);

  return (
    <div className="flex flex-col gap-6 max-w-xl">
      <h1 className="text-2xl font-bold">Detalle de trabajo</h1>

      <Card>
        <CardHeader>
          <CardTitle>{(servRes.data as { nombre: string } | null)?.nombre ?? "—"}</CardTitle>
          <Badge variant="info" className="w-fit">{ETIQUETAS_ESTADO_TRABAJO[t.estado]}</Badge>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 text-sm">
          {/* Cliente */}
          <div><span className="text-slate-500">Cliente</span><p className="font-medium">{t.nombre_cliente ?? "—"}</p></div>
          <div>
            <span className="text-slate-500">Teléfono</span>
            {t.telefono_cliente ? (
              <p>
                <a
                  href={linkWhatsApp(t.telefono_cliente)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-green-700 hover:underline cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {t.telefono_cliente}
                </a>
              </p>
            ) : (
              <p>—</p>
            )}
          </div>
          <div><span className="text-slate-500">Modelo</span><p>{t.modelo_vehiculo ?? "—"}</p></div>
          <div><span className="text-slate-500">Vehículo</span><p>{t.tipo_vehiculo}</p></div>
          <div><span className="text-slate-500">Fecha</span><p>{formatearFecha(t.fecha)}</p></div>
          <div><span className="text-slate-500">Hora</span><p>{formatearHora(t.hora)}</p></div>
          <div><span className="text-slate-500">Patente</span><p>{t.patente ?? "—"}</p></div>
          <div><span className="text-slate-500">Precio</span><p className="font-mono">{formatearMoneda(Number(t.precio_cobrado))}</p></div>
          <div><span className="text-slate-500">Pago</span><p>{ETIQUETAS_METODO_PAGO[t.metodo_pago]}</p></div>
          <div><span className="text-slate-500">Empleado</span><p>{(empRes.data as { nombre: string } | null)?.nombre ?? "—"}</p></div>
          <div className="col-span-2"><span className="text-slate-500">Observaciones</span><p>{t.observaciones ?? "—"}</p></div>
        </CardContent>
      </Card>

      <EliminarBoton id={t.id} />
    </div>
  );
}
