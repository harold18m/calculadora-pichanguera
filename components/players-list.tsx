"use client";

import { useState } from "react";
import { PlusIcon, XIcon, CheckCircle2Icon, CircleIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { Jugador } from "@/hooks/use-pichanga";

interface PlayersListProps {
  jugadores: Jugador[];
  onAdd: (nombre?: string) => void;
  onUpdate: (id: string, nombre: string) => void;
  onRemove: (id: string) => void;
  onTogglePago: (id: string) => void;
  montoRedondeado: number;
}

function formatSoles(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

export function PlayersList({
  jugadores,
  onAdd,
  onUpdate,
  onRemove,
  onTogglePago,
  montoRedondeado,
}: PlayersListProps) {
  const [nuevoNombre, setNuevoNombre] = useState("");

  const pagaron = jugadores.filter((j) => j.pagado).length;
  const total = jugadores.length;

  function handleAdd() {
    onAdd(nuevoNombre.trim() || undefined);
    setNuevoNombre("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
  }

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between">
        <div>
          <Label>Jugadores</Label>
          {total > 0 && (
            <p className="text-xs text-muted-foreground mt-0.5">
              {pagaron} de {total} pagaron
              {montoRedondeado > 0 && (
                <span className="ml-1">
                  · Recaudado: {formatSoles(pagaron * montoRedondeado)}
                </span>
              )}
            </p>
          )}
        </div>
      </div>

      {/* Input para agregar jugador */}
      <div className="flex items-center gap-2">
        <Input
          placeholder="Nombre del jugador"
          value={nuevoNombre}
          onChange={(e) => setNuevoNombre(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1"
        />
        <Button type="button" variant="outline" size="sm" onClick={handleAdd}>
          <PlusIcon className="size-4" />
          Agregar
        </Button>
      </div>

      {total === 0 && (
        <p className="text-sm text-muted-foreground">
          Agrega a los que juegan. Toca el check cuando paguen.
        </p>
      )}

      {/* Lista de jugadores */}
      {jugadores.map((jugador) => (
        <div
          key={jugador.id}
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 transition-colors ${
            jugador.pagado
              ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800"
              : ""
          }`}
        >
          <button
            type="button"
            onClick={() => onTogglePago(jugador.id)}
            className="shrink-0 p-0.5"
            aria-label={jugador.pagado ? "Marcar como no pagado" : "Marcar como pagado"}
          >
            {jugador.pagado ? (
              <CheckCircle2Icon className="size-5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <CircleIcon className="size-5 text-muted-foreground" />
            )}
          </button>

          <Input
            value={jugador.nombre}
            onChange={(e) => onUpdate(jugador.id, e.target.value)}
            placeholder="Nombre"
            className={`flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0 px-1 h-auto py-0 ${
              jugador.pagado ? "line-through text-muted-foreground" : ""
            }`}
          />

          {montoRedondeado > 0 && (
            <span className={`text-xs font-mono shrink-0 ${
              jugador.pagado ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
            }`}>
              {formatSoles(montoRedondeado)}
            </span>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => onRemove(jugador.id)}
            aria-label="Eliminar jugador"
            className="shrink-0"
          >
            <XIcon className="size-3.5" />
          </Button>
        </div>
      ))}

      {/* Barra de progreso de pago */}
      {total > 0 && montoRedondeado > 0 && (
        <div className="rounded-lg bg-muted/50 p-3">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-muted-foreground">Progreso de cobro</span>
            <span className="font-medium">
              {formatSoles(pagaron * montoRedondeado)} / {formatSoles(total * montoRedondeado)}
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${total > 0 ? (pagaron / total) * 100 : 0}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
