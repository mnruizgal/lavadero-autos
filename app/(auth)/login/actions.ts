// Server Actions para login: usa email fijo oculto + contraseña del usuario
"use server";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

const EMAIL_FIJO = "lavadero@sistema.local";

export async function ingresarAction(formData: FormData) {
  const password = formData.get("password") as string;

  if (!password) {
    return { error: "Ingresá la contraseña" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: EMAIL_FIJO,
    password,
  });

  if (error) {
    console.error("[LOGIN ERROR]", error.message, error.status, error.code);
    return { error: "Contraseña incorrecta" };
  }

  redirect("/");
}
