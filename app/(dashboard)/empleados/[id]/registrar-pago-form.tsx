// Form para registrar pago a empleado
"use client";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registrarPagoEmpleadoAction } from "../actions";

export function RegistrarPagoForm({ empleadoId }: { empleadoId: string }) {
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(fd: FormData) {
    setError(null);
    startTransition(async () => {
      const r = await registrarPagoEmpleadoAction(empleadoId, fd);
      if (r?.error) setError(r.error);
      else setAbierto(false);
    });
  }

  if (!abierto) return <Button onClick={() => setAbierto(true)}>+ Registrar pago</Button>;

  return (
    <form action={onSubmit} className="grid gap-3 sm:grid-cols-4 items-end p-4 bg-white rounded-xl border border-slate-200">
      <div className="flex flex-col gap-2">
        <Label htmlFor="fecha">Fecha</Label>
        <Input id="fecha" name="fecha" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="monto">Monto</Label>
        <Input id="monto" name="monto" type="number" step="0.01" min="0" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="descripcion">Descripción</Label>
        <Input id="descripcion" name="descripcion" />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>{pending ? "..." : "Guardar"}</Button>
        <Button type="button" variant="outline" onClick={() => setAbierto(false)}>Cancelar</Button>
      </div>
      {error && <p className="text-sm text-red-600 col-span-full">{error}</p>}
    </form>
  );
}
