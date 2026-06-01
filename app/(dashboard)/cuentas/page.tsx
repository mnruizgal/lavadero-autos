// Lista de clientes ordenada por mayor deuda primero
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatearMoneda } from "@/lib/utils";
import { NuevoClienteForm } from "./nuevo-cliente-form";
import type { ClienteCuenta } from "@/lib/types";

export default async function CuentasPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("clientes_cuenta")
    .select("*")
    .order("saldo", { ascending: true });
  const clientes = (data ?? []) as ClienteCuenta[];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Cuentas corrientes</h1>
        <p className="text-sm text-slate-500 mt-0.5">Saldos y movimientos de clientes</p>
      </div>
      <NuevoClienteForm />
      <div className="overflow-x-auto bg-white rounded-xl border border-slate-200">
        <table className="w-full min-w-[500px]">
          <thead>
            <tr className="border-b border-slate-200 text-left text-sm text-slate-600">
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Teléfono</th>
              <th className="px-4 py-3">Saldo</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map(c => (
              <tr key={c.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                <td className="px-4 py-3">
                  <Link href={`/cuentas/${c.id}`} className="font-medium hover:underline cursor-pointer">{c.nombre}</Link>
                </td>
                <td className="px-4 py-3 text-slate-600">{c.telefono ?? "—"}</td>
                <td className={`px-4 py-3 font-mono ${Number(c.saldo) < 0 ? "text-red-600" : "text-slate-700"}`}>
                  {formatearMoneda(Number(c.saldo))}
                </td>
              </tr>
            ))}
            {clientes.length === 0 && (
              <tr><td colSpan={3} className="px-4 py-8 text-center text-slate-500">Sin clientes.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
