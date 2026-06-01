// Card de turno con botones convertir/cancelar
"use client";
import Link from "next/link";
import { useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmarDialog } from "@/components/confirmar-dialog";
import { formatearHora } from "@/lib/utils";
import { cancelarTurnoAction } from "./actions";
import { Phone } from "lucide-react";
import type { Turno } from "@/lib/types";

const VARIANTES = {
  pendiente: "default",
  confirmado: "info",
  cancelado: "destructive",
  convertido: "success",
} as const;

const ETIQUETAS = {
  pendiente: "Pendiente",
  confirmado: "Confirmado",
  cancelado: "Cancelado",
  convertido: "Convertido",
};

export function TurnoFila({ turno, nombreServicio }: { turno: Turno; nombreServicio: string }) {
  const [, startTransition] = useTransition();
  const editable = turno.estado !== "cancelado" && turno.estado !== "convertido";

  return (
    <div className="flex items-center justify-between gap-3 p-4 bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all duration-200">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-mono text-sm text-slate-400">{formatearHora(turno.hora)}</span>
          <Badge variant={VARIANTES[turno.estado]}>{ETIQUETAS[turno.estado]}</Badge>
        </div>
        <p className="font-medium text-slate-900">{turno.nombre_cliente}</p>
        <div className="flex items-center gap-2 text-sm text-slate-500 mt-0.5">
          <span>{nombreServicio}</span>
          {turno.telefono && (
            <>
              <span className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1">
                <Phone className="w-3 h-3" />
                {turno.telefono}
              </span>
            </>
          )}
        </div>
      </div>
      {editable && (
        <div className="flex gap-2 shrink-0">
          <Button asChild size="sm"><Link href={`/trabajos/nuevo?turno=${turno.id}`}>Convertir</Link></Button>
          <ConfirmarDialog
            trigger={<Button size="sm" variant="outline">Cancelar</Button>}
            titulo="¿Cancelar turno?"
            descripcion={`Se cancelará el turno de ${turno.nombre_cliente}.`}
            textoConfirmar="Sí, cancelar"
            onConfirmar={() => startTransition(() => { cancelarTurnoAction(turno.id); })}
          />
        </div>
      )}
    </div>
  );
}
