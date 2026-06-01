// Detalle de cliente: datos, saldo y historial completo
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatearMoneda, formatearFecha } from "@/lib/utils";
import { RegistrarPagoClienteForm } from "./registrar-pago-cliente-form";
import type { ClienteCuenta, MovimientoCuenta } from "@/lib/types";

export default async function ClienteDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [cli, movs] = await Promise.all([
    supabase.from("clientes_cuenta").select("*").eq("id", id).single(),
    supabase
      .from("movimientos_cuenta")
      .select("*")
      .eq("cliente_id", id)
      .order("fecha", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  if (cli.error || !cli.data) notFound();
  const cliente = cli.data as ClienteCuenta;
  const movimientos = (movs.data ?? []) as MovimientoCuenta[];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">{cliente.nombre}</h1>
        <p className="text-slate-600">{cliente.telefono ?? "Sin teléfono"}</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Saldo actual</CardTitle></CardHeader>
        <CardContent>
          <p className={`text-4xl font-mono ${Number(cliente.saldo) < 0 ? "text-red-600" : "text-green-600"}`}>
            {formatearMoneda(Number(cliente.saldo))}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {Number(cliente.saldo) < 0 ? "Debe" : "A favor"}
          </p>
        </CardContent>
      </Card>

      <RegistrarPagoClienteForm clienteId={cliente.id} />

      <div>
        <h2 className="font-mono text-lg font-semibold mb-3">Historial</h2>
        <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
          <table className="w-full min-w-[500px]">
            <thead>
              <tr className="border-b border-slate-200 text-left text-sm text-slate-600">
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Descripción</th>
                <th className="px-4 py-3 text-right">Monto</th>
              </tr>
            </thead>
            <tbody>
              {movimientos.map(m => (
                <tr key={m.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                  <td className="px-4 py-3">{formatearFecha(m.fecha)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={m.tipo === "pago" ? "success" : "warning"}>
                      {m.tipo === "pago" ? "Pago" : "Cargo"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{m.descripcion ?? "—"}</td>
                  <td className={`px-4 py-3 text-right font-mono ${m.tipo === "cargo" ? "text-red-600" : "text-green-600"}`}>
                    {m.tipo === "cargo" ? "-" : "+"}{formatearMoneda(Number(m.monto))}
                  </td>
                </tr>
              ))}
              {movimientos.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500">Sin movimientos.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
