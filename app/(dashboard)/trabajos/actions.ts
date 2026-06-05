// Server actions del módulo Trabajos: crear, cambiar estado, eliminar
"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fechaHoyAR, horaAhoraAR } from "@/lib/utils";
import type { EstadoTrabajo, MetodoPago, TipoVehiculo } from "@/lib/constants";

export async function crearTrabajoAction(formData: FormData) {
  const nombre_cliente = String(formData.get("nombre_cliente") ?? "").trim() || null;
  const telefono_cliente = String(formData.get("telefono_cliente") ?? "").trim() || null;
  const modelo_vehiculo = String(formData.get("modelo_vehiculo") ?? "").trim() || null;
  const servicio_id = String(formData.get("servicio_id"));
  const tipo_vehiculo = String(formData.get("tipo_vehiculo")) as TipoVehiculo;
  const metodo_pago = String(formData.get("metodo_pago")) as MetodoPago;
  const precio_cobrado = Number(formData.get("precio_cobrado"));
  const patente = String(formData.get("patente") ?? "").trim() || null;
  const empleado_id = String(formData.get("empleado_id") ?? "") || null;
  const observaciones = String(formData.get("observaciones") ?? "").trim() || null;
  const turno_id = String(formData.get("turno_id") ?? "") || null;

  if (!servicio_id || isNaN(precio_cobrado) || precio_cobrado <= 0) {
    return { error: "Datos inválidos" };
  }

  const supabase = await createClient();

  // Fecha y hora en zona horaria Argentina (evita desfase UTC)
  const fecha = fechaHoyAR();
  const hora = horaAhoraAR();

  const { data: trabajo, error } = await supabase
    .from("trabajos")
    .insert({
      nombre_cliente,
      telefono_cliente,
      modelo_vehiculo,
      servicio_id,
      tipo_vehiculo,
      metodo_pago,
      precio_cobrado,
      patente,
      empleado_id,
      observaciones,
      turno_id,
      fecha,
      hora,
      estado: "pendiente",
    })
    .select()
    .single();

  if (error || !trabajo) return { error: error?.message ?? "Error al guardar" };

  // Si vino de un turno, marcarlo como convertido
  if (turno_id) {
    const { error: errTurno } = await supabase.from("turnos").update({ estado: "convertido" }).eq("id", turno_id);
    if (errTurno) return { error: "Trabajo guardado pero falló actualizar turno: " + errTurno.message };
    revalidatePath("/agenda");
  }

  revalidatePath("/trabajos");
  revalidatePath("/clientes");
  revalidatePath("/");
  redirect("/trabajos");
}

export async function cambiarEstadoAction(id: string, estado: EstadoTrabajo) {
  const supabase = await createClient();
  const { error } = await supabase.from("trabajos").update({ estado }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/trabajos");
  revalidatePath("/");
  return { ok: true };
}

export async function eliminarTrabajoAction(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("trabajos").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/trabajos");
  revalidatePath("/clientes");
  return { ok: true };
}
