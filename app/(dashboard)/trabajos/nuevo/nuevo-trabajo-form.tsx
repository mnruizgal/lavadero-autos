// Formulario nuevo trabajo: 4 campos visibles + sección colapsable + selector de cliente si es cuenta
"use client";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  TIPOS_VEHICULO,
  METODOS_PAGO,
  ETIQUETAS_METODO_PAGO,
} from "@/lib/constants";
import { crearTrabajoAction } from "../actions";
import type { Servicio, Empleado, ClienteCuenta, Turno } from "@/lib/types";

interface Props {
  servicios: Servicio[];
  empleados: Empleado[];
  clientes: ClienteCuenta[];
  turno?: Turno | null;
}

export function NuevoTrabajoForm({ servicios, empleados, clientes, turno }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [servicioId, setServicioId] = useState(turno?.servicio_id ?? servicios[0]?.id ?? "");
  const [precio, setPrecio] = useState<number>(
    servicios.find(s => s.id === (turno?.servicio_id ?? servicios[0]?.id))?.precio ?? 0
  );
  const [metodoPago, setMetodoPago] = useState<string>("efectivo");
  const [extras, setExtras] = useState(false);

  function onServicioChange(id: string) {
    setServicioId(id);
    const s = servicios.find(x => x.id === id);
    if (s) setPrecio(Number(s.precio));
  }

  function onSubmit(fd: FormData) {
    setError(null);
    startTransition(async () => {
      const r = await crearTrabajoAction(fd);
      if (r?.error) setError(r.error);
    });
  }

  return (
    <form action={onSubmit} className="flex flex-col gap-4">
      {turno && <input type="hidden" name="turno_id" value={turno.id} />}

      <div className="flex flex-col gap-2">
        <Label htmlFor="servicio_id">Servicio</Label>
        <select
          id="servicio_id"
          name="servicio_id"
          value={servicioId}
          onChange={e => onServicioChange(e.target.value)}
          required
          className="h-11 rounded-lg border border-slate-200 px-3 bg-white"
        >
          {servicios.map(s => (
            <option key={s.id} value={s.id}>{s.nombre}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="tipo_vehiculo">Tipo de vehículo</Label>
        <select
          id="tipo_vehiculo"
          name="tipo_vehiculo"
          defaultValue={turno?.tipo_vehiculo ?? "auto"}
          required
          className="h-11 rounded-lg border border-slate-200 px-3 bg-white"
        >
          {TIPOS_VEHICULO.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="metodo_pago">Método de pago</Label>
        <select
          id="metodo_pago"
          name="metodo_pago"
          value={metodoPago}
          onChange={e => setMetodoPago(e.target.value)}
          required
          className="h-11 rounded-lg border border-slate-200 px-3 bg-white"
        >
          {METODOS_PAGO.map(m => <option key={m} value={m}>{ETIQUETAS_METODO_PAGO[m]}</option>)}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="precio_cobrado">Precio cobrado</Label>
        <Input
          id="precio_cobrado"
          name="precio_cobrado"
          type="number"
          step="0.01"
          min="0"
          value={precio}
          onChange={e => setPrecio(Number(e.target.value))}
          required
        />
      </div>

      {metodoPago === "cuenta" && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="cliente_cuenta_id">Cliente con cuenta</Label>
          <select
            id="cliente_cuenta_id"
            name="cliente_cuenta_id"
            required
            className="h-11 rounded-lg border border-slate-200 px-3 bg-white"
          >
            <option value="">— Elegir cliente —</option>
            {clientes.map(c => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
        </div>
      )}

      <details open={extras} onToggle={(e) => setExtras((e.target as HTMLDetailsElement).open)} className="border border-slate-200 rounded-xl bg-white">
        <summary className="cursor-pointer px-4 py-3 font-medium select-none">Más datos (opcional)</summary>
        <div className="p-4 pt-0 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="patente">Patente</Label>
            <Input id="patente" name="patente" defaultValue={turno?.patente ?? ""} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="empleado_id">Empleado</Label>
            <select
              id="empleado_id"
              name="empleado_id"
              className="h-11 rounded-lg border border-slate-200 px-3 bg-white"
            >
              <option value="">— Sin asignar —</option>
              {empleados.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="observaciones">Observaciones</Label>
            <Input id="observaciones" name="observaciones" defaultValue={turno?.observaciones ?? ""} />
          </div>
        </div>
      </details>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={pending} size="lg" className="flex-1">
          {pending ? "Guardando..." : "Guardar trabajo"}
        </Button>
      </div>
    </form>
  );
}
