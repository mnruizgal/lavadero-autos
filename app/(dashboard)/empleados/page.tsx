// Página principal de empleados
import { createClient } from "@/lib/supabase/server";
import { NuevoEmpleadoForm } from "./nuevo-empleado-form";
import { EmpleadosLista } from "./empleados-lista";
import type { Empleado } from "@/lib/types";

export default async function EmpleadosPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("empleados").select("*").order("nombre");
  const empleados = (data ?? []) as Empleado[];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Empleados</h1>
      <NuevoEmpleadoForm />
      <EmpleadosLista empleados={empleados} />
    </div>
  );
}
