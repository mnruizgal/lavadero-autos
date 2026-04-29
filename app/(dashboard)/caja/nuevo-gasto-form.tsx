// Form alta de gasto
"use client";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CATEGORIAS_GASTO } from "@/lib/constants";
import { crearGastoAction } from "./actions";

export function NuevoGastoForm({ fecha }: { fecha: string }) {
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(fd: FormData) {
    setError(null);
    startTransition(async () => {
      const r = await crearGastoAction(fd);
      if (r?.error) setError(r.error);
      else setAbierto(false);
    });
  }

  if (!abierto) return <Button onClick={() => setAbierto(true)}>+ Agregar gasto</Button>;

  return (
    <form action={onSubmit} className="grid sm:grid-cols-4 gap-3 items-end p-4 bg-white rounded-xl border border-slate-200">
      <input type="hidden" name="fecha" value={fecha} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="descripcion">Descripción</Label>
        <Input id="descripcion" name="descripcion" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="monto">Monto</Label>
        <Input id="monto" name="monto" type="number" step="0.01" min="0" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="categoria">Categoría</Label>
        <select id="categoria" name="categoria" required className="h-11 rounded-lg border border-slate-200 px-3 bg-white">
          {CATEGORIAS_GASTO.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>{pending ? "..." : "Guardar"}</Button>
        <Button type="button" variant="outline" onClick={() => setAbierto(false)}>Cancelar</Button>
      </div>
      {error && <p className="text-sm text-red-600 sm:col-span-4">{error}</p>}
    </form>
  );
}
