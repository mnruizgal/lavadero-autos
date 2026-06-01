// Lista de empleados con toggle activo y enlace al detalle
"use client";
import Link from "next/link";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatearMoneda } from "@/lib/utils";
import { toggleEmpleadoAction } from "./actions";
import type { Empleado } from "@/lib/types";

export function EmpleadosLista({ empleados }: { empleados: Empleado[] }) {
  const [, startTransition] = useTransition();
  function toggle(id: string, activo: boolean) {
    startTransition(() => { toggleEmpleadoAction(id, !activo); });
  }

  return (
    <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
      <table className="w-full min-w-[600px]">
        <thead>
          <tr className="border-b border-slate-200 text-left text-sm text-slate-600">
            <th className="px-4 py-3">Nombre</th>
            <th className="px-4 py-3">Teléfono</th>
            <th className="px-4 py-3">Sueldo</th>
            <th className="px-4 py-3">Estado</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody>
          {empleados.map(e => (
            <tr key={e.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
              <td className="px-4 py-3">
                <Link href={`/empleados/${e.id}`} className="font-medium hover:underline cursor-pointer">
                  {e.nombre}
                </Link>
              </td>
              <td className="px-4 py-3 text-slate-600">{e.telefono ?? "—"}</td>
              <td className="px-4 py-3">{formatearMoneda(e.sueldo)}</td>
              <td className="px-4 py-3">
                <Badge variant={e.activo ? "success" : "default"}>
                  {e.activo ? "Activo" : "Inactivo"}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <Button size="sm" variant="outline" onClick={() => toggle(e.id, e.activo)}>
                  {e.activo ? "Desactivar" : "Activar"}
                </Button>
              </td>
            </tr>
          ))}
          {empleados.length === 0 && (
            <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">Sin empleados.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
