// Server Action para cerrar sesión
"use server";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function salirAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
