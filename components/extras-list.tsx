"use client";

import { PlusIcon, XIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { Extra } from "@/hooks/use-pichanga";

interface ExtrasListProps {
  extras: Extra[];
  onAdd: () => void;
  onUpdate: (id: string, field: "nombre" | "monto", value: string | number) => void;
  onRemove: (id: string) => void;
}

export function ExtrasList({ extras, onAdd, onUpdate, onRemove }: ExtrasListProps) {
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between">
        <Label>Extras</Label>
        <Button type="button" variant="outline" size="sm" onClick={onAdd}>
          <PlusIcon className="size-4" />
          Agregar
        </Button>
      </div>

      {extras.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Agua, chalecos, balón... agrega lo que se necesite.
        </p>
      )}

      {extras.map((extra) => (
        <div key={extra.id} className="flex items-center gap-2">
          <Input
            placeholder="Nombre (ej: Agua)"
            value={extra.nombre}
            onChange={(e) => onUpdate(extra.id, "nombre", e.target.value)}
            className="flex-1"
          />
          <Input
            type="number"
            min={0}
            step={1}
            placeholder="S/"
            value={extra.monto || ""}
            onChange={(e) => onUpdate(extra.id, "monto", Number(e.target.value) || 0)}
            inputMode="decimal"
            className="w-24"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => onRemove(extra.id)}
            aria-label="Eliminar extra"
          >
            <XIcon className="size-4" />
          </Button>
        </div>
      ))}
    </div>
  );
}
