// Cierre de caja: comparar efectivo contado vs efectivo esperado
"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatearMoneda } from "@/lib/utils";

export function CierreCaja({ efectivoEsperado }: { efectivoEsperado: number }) {
  const [contado, setContado] = useState<number>(0);
  const [calculado, setCalculado] = useState<boolean>(false);
  const diferencia = contado - efectivoEsperado;

  return (
    <Card>
      <CardHeader><CardTitle>Cierre de caja</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-sm text-slate-600">
          Efectivo esperado en caja: <span className="font-mono">{formatearMoneda(efectivoEsperado)}</span>
        </p>
        <div className="flex gap-3 items-end">
          <div className="flex flex-col gap-2 flex-1">
            <Label htmlFor="contado">Efectivo contado</Label>
            <Input
              id="contado"
              type="number"
              step="0.01"
              min="0"
              value={contado}
              onChange={e => { setContado(Number(e.target.value)); setCalculado(false); }}
            />
          </div>
          <Button onClick={() => setCalculado(true)}>Calcular</Button>
        </div>
        {calculado && (
          <div className={`p-3 rounded-lg ${diferencia === 0 ? "bg-green-50 text-green-700" : diferencia > 0 ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"}`}>
            <p className="font-medium">
              {diferencia === 0 && "✓ Caja cuadra"}
              {diferencia > 0 && `Sobrante: ${formatearMoneda(diferencia)}`}
              {diferencia < 0 && `Faltante: ${formatearMoneda(Math.abs(diferencia))}`}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
