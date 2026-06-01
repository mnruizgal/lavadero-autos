// Server actions de caja: alta de gasto y eliminar gasto
"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { fechaHoyAR } from "@/lib/utils";
import type { CategoriaGasto } from "@/lib/constants";

export async function crearGastoAction(formData: FormData) {
  const descripcion = String(formData.get("descripcion") ?? "").trim();
  const monto = Number(formData.get("monto"));
  const categoria = String(formData.get("categoria")) as CategoriaGasto;
  const fecha = String(formData.get("fecha") ?? fechaHoyAR());

  if (!descripcion || isNaN(monto) || monto <= 0) return { error: "Datos inválidos" };

  const supabase = await createClient();
  const { error } = await supabase.from("gastos").insert({ descripcion, monto, categoria, fecha });
  if (error) return { error: error.message };
  revalidatePath("/caja");
  return { ok: true };
}

export async function eliminarGastoAction(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("gastos").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/caja");
  return { ok: true };
}
