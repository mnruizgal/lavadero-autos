// Card individual de trabajo con botón inline para avanzar estado
"use client";
import Link from "next/link";
import { useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatearMoneda, formatearHora } from "@/lib/utils";
import {
  ETIQUETAS_ESTADO_TRABAJO,
  ETIQUETAS_METODO_PAGO,
  type EstadoTrabajo,
} from "@/lib/constants";
import { cambiarEstadoAction } from "./actions";
import { ChevronRight } from "lucide-react";
import type { Trabajo } from "@/lib/types";

const VARIANTE_ESTADO: Record<EstadoTrabajo, "default" | "warning" | "info" | "success"> = {
  pendiente: "default",
  en_proceso: "warning",
  listo: "info",
  entregado: "success",
};

const SIGUIENTE_ESTADO: Partial<Record<EstadoTrabajo, EstadoTrabajo>> = {
  pendiente: "en_proceso",
  en_proceso: "listo",
  listo: "entregado",
};

const TEXTO_BOTON: Partial<Record<EstadoTrabajo, string>> = {
  pendiente: "Empezar",
  en_proceso: "Listo",
  listo: "Entregar",
};

interface Props {
  trabajo: Trabajo;
  nombreServicio: string;
}

export function TrabajoFila({ trabajo, nombreServicio }: Props) {
  const [pending, startTransition] = useTransition();
  const siguiente = SIGUIENTE_ESTADO[trabajo.estado];
  const texto = TEXTO_BOTON[trabajo.estado];

  function avanzar() {
    if (siguiente) startTransition(() => { cambiarEstadoAction(trabajo.id, siguiente); });
  }

  return (
    <div className="flex items-center justify-between gap-3 p-4 bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all duration-200">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="font-mono text-sm text-slate-400">{formatearHora(trabajo.hora)}</span>
          <Badge variant={VARIANTE_ESTADO[trabajo.estado]}>{ETIQUETAS_ESTADO_TRABAJO[trabajo.estado]}</Badge>
        </div>
        <Link href={`/trabajos/${trabajo.id}`} className="font-medium text-slate-900 hover:text-sky-700 transition-colors cursor-pointer block group">
          {trabajo.nombre_cliente && <span className="text-sky-700">{trabajo.nombre_cliente} — </span>}
          {nombreServicio} — {trabajo.tipo_vehiculo}
          <ChevronRight className="inline w-4 h-4 text-slate-300 group-hover:text-sky-700 transition-colors ml-1" />
        </Link>
        <p className="text-sm text-slate-500 mt-0.5">
          {formatearMoneda(Number(trabajo.precio_cobrado))} · {ETIQUETAS_METODO_PAGO[trabajo.metodo_pago]}
          {trabajo.patente && ` · ${trabajo.patente}`}
          {trabajo.modelo_vehiculo && ` · ${trabajo.modelo_vehiculo}`}
        </p>
      </div>
      {siguiente && (
        <Button onClick={avanzar} size="sm" disabled={pending}>
          {pending ? "..." : texto}
        </Button>
      )}
    </div>
  );
}
