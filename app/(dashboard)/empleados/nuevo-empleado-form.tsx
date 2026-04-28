// Formulario alta de empleado
"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { crearEmpleadoAction } from "./actions";

export function NuevoEmpleadoForm() {
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(fd: FormData) {
    setError(null);
    startTransition(async () => {
      const r = await crearEmpleadoAction(fd);
      if (r?.error) setError(r.error);
      else setAbierto(false);
    });
  }

  if (!abierto) return <Button onClick={() => setAbierto(true)}>+ Nuevo empleado</Button>;

  return (
    <form action={onSubmit} className="grid gap-3 sm:grid-cols-4 items-end p-4 bg-white rounded-xl border border-slate-200">
      <div className="flex flex-col gap-2">
        <Label htmlFor="nombre">Nombre</Label>
        <Input id="nombre" name="nombre" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="telefono">Teléfono</Label>
        <Input id="telefono" name="telefono" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="sueldo">Sueldo acordado</Label>
        <Input id="sueldo" name="sueldo" type="number" step="0.01" min="0" required />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>{pending ? "Guardando..." : "Guardar"}</Button>
        <Button type="button" variant="outline" onClick={() => setAbierto(false)}>Cancelar</Button>
      </div>
      {error && <p className="text-sm text-red-600 col-span-full">{error}</p>}
    </form>
  );
}
