// Selector de rango de fechas que actualiza query params
"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SelectorPeriodo({ desde, hasta }: { desde: string; hasta: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function actualizar(campo: "desde" | "hasta", valor: string) {
    const sp = new URLSearchParams(params.toString());
    sp.set(campo, valor);
    router.push(`${pathname}?${sp.toString()}`);
  }

  return (
    <div className="flex gap-3 items-end">
      <div className="flex flex-col gap-2">
        <Label htmlFor="desde">Desde</Label>
        <Input id="desde" type="date" value={desde} onChange={e => actualizar("desde", e.target.value)} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="hasta">Hasta</Label>
        <Input id="hasta" type="date" value={hasta} onChange={e => actualizar("hasta", e.target.value)} />
      </div>
    </div>
  );
}
