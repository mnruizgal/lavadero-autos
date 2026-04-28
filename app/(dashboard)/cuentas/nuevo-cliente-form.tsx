// Form alta cliente con cuenta
"use client";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { crearClienteAction } from "./actions";

export function NuevoClienteForm() {
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(fd: FormData) {
    setError(null);
    startTransition(async () => {
      const r = await crearClienteAction(fd);
      if (r?.error) setError(r.error);
      else setAbierto(false);
    });
  }

  if (!abierto) return <Button onClick={() => setAbierto(true)}>+ Nuevo cliente</Button>;

  return (
    <form action={onSubmit} className="grid gap-3 sm:grid-cols-3 items-end p-4 bg-white rounded-xl border border-slate-200">
      <div className="flex flex-col gap-2">
        <Label htmlFor="nombre">Nombre</Label>
        <Input id="nombre" name="nombre" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="telefono">Teléfono</Label>
        <Input id="telefono" name="telefono" />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>{pending ? "..." : "Guardar"}</Button>
        <Button type="button" variant="outline" onClick={() => setAbierto(false)}>Cancelar</Button>
      </div>
      {error && <p className="text-sm text-red-600 col-span-full">{error}</p>}
    </form>
  );
}
