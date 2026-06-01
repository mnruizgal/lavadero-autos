// Página de login: solo campo contraseña, sin email visible
"use client";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Droplets, Lock } from "lucide-react";
import { ingresarAction } from "./actions";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await ingresarAction(formData);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-900 p-4 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }}
      />
      {/* Gradient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-700/20 rounded-full blur-[120px]" />

      <div className="relative w-full max-w-sm">
        {/* Brand header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-sky-700 mb-4 shadow-lg shadow-sky-700/30">
            <Droplets className="w-8 h-8 text-white" />
          </div>
          <h1 className="font-mono text-3xl font-bold text-white tracking-tight">Lavadero</h1>
          <p className="text-slate-400 mt-1 text-sm">Sistema de gestión</p>
        </div>

        {/* Login card */}
        <div className="bg-white rounded-2xl shadow-2xl shadow-black/20 p-6 sm:p-8 border border-slate-200/50">
          <form action={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Label htmlFor="password" className="text-slate-700 font-medium">Contraseña</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoFocus
                  required
                  disabled={pending}
                  className="pl-10"
                  placeholder="Ingresá tu contraseña"
                />
              </div>
            </div>
            {error && (
              <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg border border-red-100">
                <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-red-500" />
                {error}
              </div>
            )}
            <Button type="submit" disabled={pending} className="w-full h-12 text-base font-semibold">
              {pending ? "Ingresando..." : "Ingresar"}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-slate-500 mt-6">Sistema de uso interno</p>
      </div>
    </main>
  );
}
