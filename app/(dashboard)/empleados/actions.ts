// Server actions del módulo Empleados: alta, toggle, registrar pago
"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { fechaHoyAR } from "@/lib/utils";

export async function crearEmpleadoAction(formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  const telefono = String(formData.get("telefono") ?? "").trim() || null;
  const sueldo = Number(formData.get("sueldo") ?? 0);

  if (!nombre || isNaN(sueldo) || sueldo < 0) return { error: "Datos inválidos" };

  const supabase = await createClient();
  const { error } = await supabase.from("empleados").insert({ nombre, telefono, sueldo });
  if (error) return { error: error.message };
  revalidatePath("/empleados");
  return { ok: true };
}

export async function toggleEmpleadoAction(id: string, activo: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.from("empleados").update({ activo }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/empleados");
  return { ok: true };
}

export async function registrarPagoEmpleadoAction(empleado_id: string, formData: FormData) {
  const monto = Number(formData.get("monto"));
  const descripcion = String(formData.get("descripcion") ?? "").trim() || null;
  const fecha = String(formData.get("fecha") ?? fechaHoyAR());

  if (isNaN(monto) || monto <= 0) return { error: "Monto inválido" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("pagos_empleados")
    .insert({ empleado_id, monto, descripcion, fecha });
  if (error) return { error: error.message };
  revalidatePath(`/empleados/${empleado_id}`);
  return { ok: true };
}
