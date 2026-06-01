// Vista diaria de la agenda
import { createClient } from "@/lib/supabase/server";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { NuevoTurnoForm } from "./nuevo-turno-form";
import { TurnoFila } from "./turno-fila";
import type { Turno, Servicio } from "@/lib/types";
import { fechaHoyAR } from "@/lib/utils";

export default async function AgendaPage({
  searchParams,
}: {
  searchParams: Promise<{ fecha?: string }>;
}) {
  const sp = await searchParams;
  const fecha = sp.fecha ?? fechaHoyAR();
  const supabase = await createClient();

  const [turnosRes, servRes] = await Promise.all([
    supabase.from("turnos").select("*").eq("fecha", fecha).order("hora"),
    supabase.from("servicios").select("*").eq("activo", true).order("nombre"),
  ]);

  const turnos = (turnosRes.data ?? []) as Turno[];
  const servicios = (servRes.data ?? []) as Servicio[];
  const nombreServ = (sid: string | null) =>
    sid ? servicios.find(s => s.id === sid)?.nombre ?? "—" : "Servicio sin definir";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Agenda</h1>
        <p className="text-sm text-slate-500 mt-0.5">Turnos programados</p>
      </div>

      <form className="flex items-end gap-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="fecha">Fecha</Label>
          <Input id="fecha" name="fecha" type="date" defaultValue={fecha} />
        </div>
        <Button type="submit" variant="outline">Ver</Button>
      </form>

      <NuevoTurnoForm servicios={servicios} />

      <div className="flex flex-col gap-3">
        {turnos.map(t => (
          <TurnoFila key={t.id} turno={t} nombreServicio={nombreServ(t.servicio_id)} />
        ))}
        {turnos.length === 0 && (
          <p className="text-center text-slate-500 py-8">No hay turnos en esta fecha.</p>
        )}
      </div>
    </div>
  );
}
