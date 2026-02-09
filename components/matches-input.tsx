"use client";

import { MinusIcon, PlusIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface MatchesInputProps {
  value: number;
  onChange: (value: number) => void;
}

export function MatchesInput({ value, onChange }: MatchesInputProps) {
  function decrement() {
    if (value > 1) onChange(value - 1);
  }

  function increment() {
    onChange(value + 1);
  }

  return (
    <div className="grid gap-2">
      <Label htmlFor="partidos">Partidos jugados</Label>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={decrement}
          disabled={value <= 1}
          aria-label="Menos partidos"
        >
          <MinusIcon className="size-4" />
        </Button>
        <Input
          id="partidos"
          type="number"
          min={1}
          step={1}
          placeholder="1"
          value={value || ""}
          onChange={(e) => {
            const n = parseInt(e.target.value, 10);
            onChange(isNaN(n) ? 1 : Math.max(1, n));
          }}
          inputMode="numeric"
          className="w-20 text-center"
        />
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          onClick={increment}
          aria-label="Más partidos"
        >
          <PlusIcon className="size-4" />
        </Button>
      </div>
    </div>
  );
}
