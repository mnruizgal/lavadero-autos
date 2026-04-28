// Card individual de trabajo con botón inline para marcar listo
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
  const [, startTransition] = useTransition();
  const siguiente = SIGUIENTE_ESTADO[trabajo.estado];
  const texto = TEXTO_BOTON[trabajo.estado];

  function avanzar() {
    if (siguiente) startTransition(() => { cambiarEstadoAction(trabajo.id, siguiente); });
  }

  return (
    <div className="flex items-center justify-between gap-3 p-4 bg-white rounded-xl border border-slate-200">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="font-mono text-sm text-slate-500">{formatearHora(trabajo.hora)}</span>
          <Badge variant={VARIANTE_ESTADO[trabajo.estado]}>{ETIQUETAS_ESTADO_TRABAJO[trabajo.estado]}</Badge>
        </div>
        <Link href={`/trabajos/${trabajo.id}`} className="font-medium hover:underline cursor-pointer block">
          {nombreServicio} — {trabajo.tipo_vehiculo}
        </Link>
        <p className="text-sm text-slate-600">
          {formatearMoneda(Number(trabajo.precio_cobrado))} · {ETIQUETAS_METODO_PAGO[trabajo.metodo_pago]}
          {trabajo.patente && ` · ${trabajo.patente}`}
        </p>
      </div>
      {siguiente && (
        <Button onClick={avanzar} size="sm">{texto}</Button>
      )}
    </div>
  );
}
