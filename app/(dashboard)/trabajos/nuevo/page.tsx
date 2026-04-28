// Página de alta de trabajo. Acepta ?turno=ID para pre-cargar desde un turno.
import { createClient } from "@/lib/supabase/server";
import { NuevoTrabajoForm } from "./nuevo-trabajo-form";
import type { Servicio, Empleado, ClienteCuenta, Turno } from "@/lib/types";

export default async function NuevoTrabajoPage({
  searchParams,
}: {
  searchParams: Promise<{ turno?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await createClient();

  const [servRes, empRes, cliRes, turnoRes] = await Promise.all([
    supabase.from("servicios").select("*").eq("activo", true).order("nombre"),
    supabase.from("empleados").select("*").eq("activo", true).order("nombre"),
    supabase.from("clientes_cuenta").select("*").order("nombre"),
    sp.turno
      ? supabase.from("turnos").select("*").eq("id", sp.turno).single()
      : Promise.resolve({ data: null }),
  ]);

  return (
    <div className="flex flex-col gap-4 max-w-xl">
      <h1 className="text-2xl font-bold">Nuevo trabajo</h1>
      <NuevoTrabajoForm
        servicios={(servRes.data ?? []) as Servicio[]}
        empleados={(empRes.data ?? []) as Empleado[]}
        clientes={(cliRes.data ?? []) as ClienteCuenta[]}
        turno={(turnoRes.data ?? null) as Turno | null}
      />
    </div>
  );
}
