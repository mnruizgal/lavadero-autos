// Server actions del módulo Servicios: crear, editar precio, toggle activo
"use server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { CategoriaServicio } from "@/lib/constants";

export async function crearServicioAction(formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  const precio = Number(formData.get("precio"));
  const categoria = String(formData.get("categoria")) as CategoriaServicio;

  if (!nombre || isNaN(precio) || precio <= 0) {
    return { error: "Datos inválidos" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("servicios")
    .insert({ nombre, precio, categoria, activo: true });

  if (error) return { error: error.message };
  revalidatePath("/servicios");
  return { ok: true };
}

export async function actualizarPrecioAction(id: string, precio: number) {
  if (isNaN(precio) || precio < 0) return { error: "Precio inválido" };
  const supabase = await createClient();
  const { error } = await supabase.from("servicios").update({ precio }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/servicios");
  return { ok: true };
}

export async function toggleActivoAction(id: string, activo: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.from("servicios").update({ activo }).eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/servicios");
  return { ok: true };
}
