// Página de alta de trabajo. Acepta ?turno=ID para pre-cargar desde un turno.
import { createClient } from "@/lib/supabase/server";
import { NuevoTrabajoForm } from "./nuevo-trabajo-form";
import type { Servicio, Empleado, Turno } from "@/lib/types";

interface ClientePrevio {
  nombre: string;
  telefono: string | null;
  modelo: string | null;
}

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
    // Clientes distintos desde trabajos previos (para autocomplete)
    supabase
      .from("trabajos")
      .select("nombre_cliente, telefono_cliente, modelo_vehiculo")
      .not("nombre_cliente", "is", null)
      .order("created_at", { ascending: false }),
    sp.turno
      ? supabase.from("turnos").select("*").eq("id", sp.turno).single()
      : Promise.resolve({ data: null }),
  ]);

  // Deduplicar clientes por nombre (más reciente primero por el order)
  const clientesMap = new Map<string, ClientePrevio>();
  for (const row of (cliRes.data ?? []) as { nombre_cliente: string; telefono_cliente: string | null; modelo_vehiculo: string | null }[]) {
    if (!clientesMap.has(row.nombre_cliente)) {
      clientesMap.set(row.nombre_cliente, {
        nombre: row.nombre_cliente,
        telefono: row.telefono_cliente,
        modelo: row.modelo_vehiculo,
      });
    }
  }
  const clientesPrevios = Array.from(clientesMap.values());

  return (
    <div className="flex flex-col gap-4 max-w-xl">
      <h1 className="text-2xl font-bold">Nuevo trabajo</h1>
      <NuevoTrabajoForm
        servicios={(servRes.data ?? []) as Servicio[]}
        empleados={(empRes.data ?? []) as Empleado[]}
        clientesPrevios={clientesPrevios}
        turno={(turnoRes.data ?? null) as Turno | null}
      />
    </div>
  );
}
