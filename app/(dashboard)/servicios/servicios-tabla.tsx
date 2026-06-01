// Tabla de servicios con edición inline de precio y toggle activo
"use client";
import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatearMoneda } from "@/lib/utils";
import { actualizarPrecioAction, toggleActivoAction } from "./actions";
import type { Servicio } from "@/lib/types";

export function ServiciosTabla({ servicios }: { servicios: Servicio[] }) {
  const [editando, setEditando] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function guardarPrecio(id: string, fd: FormData) {
    const precio = Number(fd.get("precio"));
    startTransition(async () => {
      await actualizarPrecioAction(id, precio);
      setEditando(null);
    });
  }

  function toggle(id: string, activo: boolean) {
    startTransition(() => { toggleActivoAction(id, !activo); });
  }

  return (
    <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
      <table className="w-full min-w-[600px]">
        <thead>
          <tr className="border-b border-slate-200 text-left text-sm text-slate-600">
            <th className="px-4 py-3">Nombre</th>
            <th className="px-4 py-3">Categoría</th>
            <th className="px-4 py-3">Precio</th>
            <th className="px-4 py-3">Estado</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody>
          {servicios.map(s => (
            <tr key={s.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
              <td className="px-4 py-3 font-medium">{s.nombre}</td>
              <td className="px-4 py-3 text-slate-600">{s.categoria}</td>
              <td className="px-4 py-3">
                {editando === s.id ? (
                  <form action={(fd) => guardarPrecio(s.id, fd)} className="flex gap-2">
                    <Input
                      name="precio"
                      type="number"
                      step="0.01"
                      defaultValue={s.precio}
                      className="w-28 h-9"
                      autoFocus
                    />
                    <Button type="submit" size="sm">OK</Button>
                  </form>
                ) : (
                  <button
                    onClick={() => setEditando(s.id)}
                    className="hover:underline cursor-pointer"
                  >
                    {formatearMoneda(s.precio)}
                  </button>
                )}
              </td>
              <td className="px-4 py-3">
                <Badge variant={s.activo ? "success" : "default"}>
                  {s.activo ? "Activo" : "Inactivo"}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <Button size="sm" variant="outline" onClick={() => toggle(s.id, s.activo)}>
                  {s.activo ? "Desactivar" : "Activar"}
                </Button>
              </td>
            </tr>
          ))}
          {servicios.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                No hay servicios cargados.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
