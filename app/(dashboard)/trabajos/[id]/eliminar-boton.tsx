// Botón de eliminación con confirmación
"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmarDialog } from "@/components/confirmar-dialog";
import { eliminarTrabajoAction } from "../actions";

export function EliminarBoton({ id }: { id: string }) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  return (
    <ConfirmarDialog
      trigger={<Button variant="destructive">Eliminar trabajo</Button>}
      titulo="¿Eliminar trabajo?"
      descripcion="Esta acción no se puede deshacer. Si el trabajo está en cuenta corriente, también se eliminará el cargo asociado."
      textoConfirmar="Eliminar"
      onConfirmar={() =>
        startTransition(async () => {
          await eliminarTrabajoAction(id);
          router.push("/trabajos");
        })
      }
    />
  );
}
