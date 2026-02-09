"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface PlayersInputProps {
  value: number;
  onChange: (value: number) => void;
}

export function PlayersInput({ value, onChange }: PlayersInputProps) {
  function decrement() {
    if (value > 1) onChange(value - 1);
  }

  function increment() {
    onChange(value + 1);
  }

  return (
    <div className="grid gap-2">
      <Label htmlFor="jugadores">Jugadores que pagan</Label>
      <p className="text-xs text-muted-foreground -mt-1">
        Solo los que ponen plata. Si alguien va de invitado, no lo cuentes.
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={decrement}
          disabled={value <= 1}
          aria-label="Menos jugadores"
        >
          <MinusIcon className="size-4" />
        </Button>
        <Input
          id="jugadores"
          type="number"
          min={1}
          step={1}
          placeholder="10"
          value={value || ""}
          onChange={(e) => {
            const n = parseInt(e.target.value, 10);
            onChange(isNaN(n) ? 0 : Math.max(0, n));
          }}
          inputMode="numeric"
          className="w-20 text-center"
        />
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={increment}
          aria-label="Más jugadores"
        >
          <PlusIcon className="size-4" />
        </Button>
      </div>
    </div>
  );
}
