// Formulario para alta de servicio
"use client";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CATEGORIAS_SERVICIO } from "@/lib/constants";
import { crearServicioAction } from "./actions";

export function NuevoServicioForm() {
  const [error, setError] = useState<string | null>(null);
  const [abierto, setAbierto] = useState(false);
  const [pending, startTransition] = useTransition();

  function onSubmit(fd: FormData) {
    setError(null);
    startTransition(async () => {
      const r = await crearServicioAction(fd);
      if (r?.error) setError(r.error);
      else setAbierto(false);
    });
  }

  if (!abierto) {
    return (
      <Button onClick={() => setAbierto(true)}>+ Nuevo servicio</Button>
    );
  }

  return (
    <form action={onSubmit} className="grid gap-3 sm:grid-cols-4 items-end p-4 bg-white rounded-xl border border-slate-200">
      <div className="flex flex-col gap-2">
        <Label htmlFor="nombre">Nombre</Label>
        <Input id="nombre" name="nombre" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="precio">Precio</Label>
        <Input id="precio" name="precio" type="number" step="0.01" min="0" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="categoria">Categoría</Label>
        <select
          id="categoria"
          name="categoria"
          className="h-11 rounded-lg border border-slate-200 px-3 bg-white"
          required
        >
          {CATEGORIAS_SERVICIO.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>{pending ? "Guardando..." : "Guardar"}</Button>
        <Button type="button" variant="outline" onClick={() => setAbierto(false)}>Cancelar</Button>
      </div>
      {error && <p className="text-sm text-red-600 col-span-full">{error}</p>}
    </form>
  );
}
