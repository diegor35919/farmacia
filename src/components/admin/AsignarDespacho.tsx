"use client";

import { useState, useTransition } from "react";
import { actualizarDespachoPedido } from "@/services/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AsignarDespacho({
  pedidoId,
  courier: courierInicial,
  numeroSeguimiento: numeroSeguimientoInicial,
}: {
  pedidoId: string;
  courier: string | null;
  numeroSeguimiento: string | null;
}) {
  const [courier, setCourier] = useState(courierInicial ?? "");
  const [numeroSeguimiento, setNumeroSeguimiento] = useState(
    numeroSeguimientoInicial ?? "",
  );
  const [pendiente, startTransition] = useTransition();
  const [guardado, setGuardado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function guardar() {
    setGuardado(false);
    setError(null);
    startTransition(async () => {
      const r = await actualizarDespachoPedido(pedidoId, {
        courier,
        numeroSeguimiento,
      });
      if (!r.ok) setError(r.error ?? "No se pudo guardar.");
      else setGuardado(true);
    });
  }

  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <div className="space-y-1.5">
        <Label htmlFor="courier">Courier</Label>
        <Input
          id="courier"
          placeholder="Ej. Paket"
          value={courier}
          onChange={(e) => {
            setCourier(e.target.value);
            setGuardado(false);
          }}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="tracking">Número de seguimiento</Label>
        <Input
          id="tracking"
          placeholder="Ej. PK-123456"
          value={numeroSeguimiento}
          onChange={(e) => {
            setNumeroSeguimiento(e.target.value);
            setGuardado(false);
          }}
        />
      </div>
      <div className="flex items-center gap-2">
        <Button size="sm" disabled={pendiente} onClick={guardar}>
          {pendiente ? "Guardando…" : "Guardar"}
        </Button>
        {guardado && (
          <span className="text-xs text-brand-green">Guardado</span>
        )}
      </div>
      {error && <p className="text-xs text-red-600 sm:col-span-3">{error}</p>}
    </div>
  );
}
