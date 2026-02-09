"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CostInputProps {
  value: number;
  onChange: (value: number) => void;
}

export function CostInput({ value, onChange }: CostInputProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor="cancha">Costo de cancha (S/)</Label>
      <Input
        id="cancha"
        type="number"
        min={0}
        step={1}
        placeholder="120"
        value={value || ""}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        inputMode="decimal"
      />
    </div>
  );
}
