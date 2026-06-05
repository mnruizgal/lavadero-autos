// Lista de clientes únicos agregados desde trabajos
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatearFecha, linkWhatsApp } from "@/lib/utils";
import { Phone } from "lucide-react";
import type { Trabajo } from "@/lib/types";

interface ClienteResumen {
  nombre: string;
  telefono: string | null;
  modelo: string | null;
  cantidadTrabajos: number;
  ultimaFecha: string;
}

export default async function ClientesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("trabajos")
    .select("nombre_cliente, telefono_cliente, modelo_vehiculo, fecha")
    .not("nombre_cliente", "is", null)
    .order("fecha", { ascending: false });

  // Agrupar por nombre_cliente (más reciente primero por el order)
  const mapa = new Map<string, ClienteResumen>();
  for (const row of (data ?? []) as Pick<Trabajo, "nombre_cliente" | "telefono_cliente" | "modelo_vehiculo" | "fecha">[]) {
    const nombre = row.nombre_cliente!;
    const existente = mapa.get(nombre);
    if (existente) {
      existente.cantidadTrabajos++;
    } else {
      mapa.set(nombre, {
        nombre,
        telefono: row.telefono_cliente,
        modelo: row.modelo_vehiculo,
        cantidadTrabajos: 1,
        ultimaFecha: row.fecha,
      });
    }
  }
  const clientes = Array.from(mapa.values());

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Clientes</h1>
        <p className="text-sm text-slate-500 mt-0.5">Base de clientes desde trabajos registrados</p>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
        <table className="w-full min-w-[600px]">
          <thead>
            <tr className="border-b border-slate-200 text-left text-sm text-slate-600">
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Teléfono</th>
              <th className="px-4 py-3">Modelo</th>
              <th className="px-4 py-3 text-center">Trabajos</th>
              <th className="px-4 py-3">Último</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map(c => (
              <tr key={c.nombre} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                <td className="px-4 py-3">
                  <Link
                    href={`/clientes/${encodeURIComponent(c.nombre)}`}
                    className="font-medium text-slate-900 hover:text-sky-700 hover:underline cursor-pointer transition-colors"
                  >
                    {c.nombre}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  {c.telefono ? (
                    <a
                      href={linkWhatsApp(c.telefono)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-green-700 hover:underline cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      {c.telefono}
                    </a>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-600">{c.modelo ?? "—"}</td>
                <td className="px-4 py-3 text-center font-mono">{c.cantidadTrabajos}</td>
                <td className="px-4 py-3 text-slate-600">{formatearFecha(c.ultimaFecha)}</td>
              </tr>
            ))}
            {clientes.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Sin clientes. Se agregan automáticamente al registrar trabajos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
