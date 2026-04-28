// Formulario alta de turno
"use client";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TIPOS_VEHICULO } from "@/lib/constants";
import { crearTurnoAction } from "./actions";
import type { Servicio } from "@/lib/types";

export function NuevoTurnoForm({ servicios }: { servicios: Servicio[] }) {
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(fd: FormData) {
    setError(null);
    startTransition(async () => {
      const r = await crearTurnoAction(fd);
      if (r?.error) setError(r.error);
      else setAbierto(false);
    });
  }

  if (!abierto) return <Button onClick={() => setAbierto(true)}>+ Nuevo turno</Button>;

  return (
    <form action={onSubmit} className="grid sm:grid-cols-2 gap-3 p-4 bg-white rounded-xl border border-slate-200">
      <div className="flex flex-col gap-2">
        <Label htmlFor="fecha">Fecha</Label>
        <Input id="fecha" name="fecha" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="hora">Hora</Label>
        <Input id="hora" name="hora" type="time" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="nombre_cliente">Cliente</Label>
        <Input id="nombre_cliente" name="nombre_cliente" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="telefono">Teléfono</Label>
        <Input id="telefono" name="telefono" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="servicio_id">Servicio</Label>
        <select id="servicio_id" name="servicio_id" className="h-11 rounded-lg border border-slate-200 px-3 bg-white">
          <option value="">— Sin definir —</option>
          {servicios.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="tipo_vehiculo">Vehículo</Label>
        <select id="tipo_vehiculo" name="tipo_vehiculo" className="h-11 rounded-lg border border-slate-200 px-3 bg-white">
          <option value="">— Sin definir —</option>
          {TIPOS_VEHICULO.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="patente">Patente</Label>
        <Input id="patente" name="patente" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="observaciones">Observaciones</Label>
        <Input id="observaciones" name="observaciones" />
      </div>
      <div className="sm:col-span-2 flex gap-2">
        <Button type="submit" disabled={pending}>{pending ? "..." : "Guardar"}</Button>
        <Button type="button" variant="outline" onClick={() => setAbierto(false)}>Cancelar</Button>
      </div>
      {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
    </form>
  );
}
