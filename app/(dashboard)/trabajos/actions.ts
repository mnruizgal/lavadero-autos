// Server actions del módulo Trabajos: crear, cambiar estado, eliminar
"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fechaHoyAR, horaAhoraAR } from "@/lib/utils";
import type { EstadoTrabajo, MetodoPago, TipoVehiculo } from "@/lib/constants";

export async function crearTrabajoAction(formData: FormData) {
  const servicio_id = String(formData.get("servicio_id"));
  const tipo_vehiculo = String(formData.get("tipo_vehiculo")) as TipoVehiculo;
  const metodo_pago = String(formData.get("metodo_pago")) as MetodoPago;
  const precio_cobrado = Number(formData.get("precio_cobrado"));
  const patente = String(formData.get("patente") ?? "").trim() || null;
  const empleado_id = String(formData.get("empleado_id") ?? "") || null;
  const observaciones = String(formData.get("observaciones") ?? "").trim() || null;
  const cliente_cuenta_id = String(formData.get("cliente_cuenta_id") ?? "") || null;
  const turno_id = String(formData.get("turno_id") ?? "") || null;

  if (!servicio_id || isNaN(precio_cobrado) || precio_cobrado <= 0) {
    return { error: "Datos inválidos" };
  }

  if (metodo_pago === "cuenta" && !cliente_cuenta_id) {
    return { error: "Seleccioná un cliente para cuenta corriente" };
  }

  const supabase = await createClient();

  // Fecha y hora en zona horaria Argentina (evita desfase UTC)
  const fecha = fechaHoyAR();
  const hora = horaAhoraAR();

  const { data: trabajo, error } = await supabase
    .from("trabajos")
    .insert({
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

  // Si es cuenta corriente, generar movimiento (cargo)
  if (metodo_pago === "cuenta" && cliente_cuenta_id) {
    const { error: errMov } = await supabase.from("movimientos_cuenta").insert({
      cliente_id: cliente_cuenta_id,
      trabajo_id: trabajo.id,
      fecha,
      monto: precio_cobrado,
      tipo: "cargo",
      descripcion: "Trabajo en cuenta",
    });
    if (errMov) return { error: "Trabajo guardado pero falló el cargo a cuenta: " + errMov.message };
  }

  // Si vino de un turno, marcarlo como convertido
  if (turno_id) {
    const { error: errTurno } = await supabase.from("turnos").update({ estado: "convertido" }).eq("id", turno_id);
    if (errTurno) return { error: "Trabajo guardado pero falló actualizar turno: " + errTurno.message };
    revalidatePath("/agenda");
  }

  revalidatePath("/trabajos");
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
  // Eliminar movimientos de cuenta asociados primero
  await supabase.from("movimientos_cuenta").delete().eq("trabajo_id", id);
  const { error } = await supabase.from("trabajos").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/trabajos");
  return { ok: true };
}
