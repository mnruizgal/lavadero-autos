// Página principal de servicios: lista todos los servicios y permite alta
import { createClient } from "@/lib/supabase/server";
import { NuevoServicioForm } from "./nuevo-servicio-form";
import { ServiciosTabla } from "./servicios-tabla";
import type { Servicio } from "@/lib/types";

export default async function ServiciosPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("servicios").select("*").order("categoria").order("nombre");
  const servicios = (data ?? []) as Servicio[];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Servicios</h1>
      </div>
      <NuevoServicioForm />
      <ServiciosTabla servicios={servicios} />
    </div>
  );
}
