// Lista cronológica de trabajos del día con totales al pie
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TrabajoFila } from "./trabajo-fila";
import { TotalesPie } from "./totales-pie";
import type { Trabajo, Servicio } from "@/lib/types";
import { fechaHoyAR } from "@/lib/utils";

export default async function TrabajosPage({
  searchParams,
}: {
  searchParams: Promise<{ fecha?: string }>;
}) {
  const sp = await searchParams;
  const fecha = sp.fecha ?? fechaHoyAR();
  const supabase = await createClient();

  const [trabajosRes, servRes] = await Promise.all([
    supabase.from("trabajos").select("*").eq("fecha", fecha).order("hora"),
    supabase.from("servicios").select("id,nombre"),
  ]);

  const trabajos = (trabajosRes.data ?? []) as Trabajo[];
  const servicios = (servRes.data ?? []) as Pick<Servicio, "id" | "nombre">[];
  const nombreServicio = (sid: string) => servicios.find(s => s.id === sid)?.nombre ?? "—";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Trabajos</h1>
          <p className="text-sm text-slate-500 mt-0.5">Registro del día</p>
        </div>
        <Button asChild><Link href="/trabajos/nuevo">+ Nuevo trabajo</Link></Button>
      </div>

      <form className="flex items-end gap-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="fecha">Fecha</Label>
          <Input id="fecha" name="fecha" type="date" defaultValue={fecha} />
        </div>
        <Button type="submit" variant="outline">Ver</Button>
      </form>

      <div className="flex flex-col gap-3">
        {trabajos.map(t => (
          <TrabajoFila key={t.id} trabajo={t} nombreServicio={nombreServicio(t.servicio_id)} />
        ))}
        {trabajos.length === 0 && (
          <p className="text-center text-slate-500 py-8">No hay trabajos en esta fecha.</p>
        )}
      </div>

      {trabajos.length > 0 && <TotalesPie trabajos={trabajos} />}
    </div>
  );
}
