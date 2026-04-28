// Server actions de cuentas: alta cliente, registrar pago
"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function crearClienteAction(formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  const telefono = String(formData.get("telefono") ?? "").trim() || null;

  if (!nombre) return { error: "Nombre requerido" };

  const supabase = await createClient();
  const { error } = await supabase.from("clientes_cuenta").insert({ nombre, telefono });
  if (error) return { error: error.message };
  revalidatePath("/cuentas");
  return { ok: true };
}

export async function registrarPagoClienteAction(clienteId: string, formData: FormData) {
  const monto = Number(formData.get("monto"));
  const descripcion = String(formData.get("descripcion") ?? "").trim() || "Pago en efectivo";

  if (isNaN(monto) || monto <= 0) return { error: "Monto inválido" };

  const supabase = await createClient();
  const { error } = await supabase.from("movimientos_cuenta").insert({
    cliente_id: clienteId,
    monto,
    tipo: "pago",
    descripcion,
  });
  if (error) return { error: error.message };
  revalidatePath(`/cuentas/${clienteId}`);
  revalidatePath("/cuentas");
  return { ok: true };
}
