// Server actions de Agenda: crear turno, cancelar
"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { TipoVehiculo } from "@/lib/constants";

export async function crearTurnoAction(formData: FormData) {
  const fecha = String(formData.get("fecha"));
  const hora = String(formData.get("hora"));
  const nombre_cliente = String(formData.get("nombre_cliente") ?? "").trim();
  const telefono = String(formData.get("telefono") ?? "").trim() || null;
  const servicio_id = String(formData.get("servicio_id") ?? "") || null;
  const tipo_vehiculo = (String(formData.get("tipo_vehiculo") ?? "") || null) as TipoVehiculo | null;
  const patente = String(formData.get("patente") ?? "").trim() || null;
  const observaciones = String(formData.get("observaciones") ?? "").trim() || null;

  if (!fecha || !hora || !nombre_cliente) return { error: "Datos incompletos" };

  const supabase = await createClient();
  const { error } = await supabase.from("turnos").insert({
    fecha, hora, nombre_cliente, telefono, servicio_id, tipo_vehiculo, patente, observaciones,
  });
  if (error) return { error: error.message };
  revalidatePath("/agenda");
  return { ok: true };
}

export async function cancelarTurnoAction(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("turnos").update({ estado: "cancelado" }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/agenda");
  return { ok: true };
}
