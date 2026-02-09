"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CollectorConfig, MetodoPago } from "@/hooks/use-collector";

interface ConfigModalProps {
  open: boolean;
  onSave: (config: CollectorConfig) => void;
  initialConfig: CollectorConfig;
}

export function ConfigModal({ open, onSave, initialConfig }: ConfigModalProps) {
  const [nombre, setNombre] = useState(initialConfig.nombre);
  const [celular, setCelular] = useState(initialConfig.celular);
  const [metodo, setMetodo] = useState<MetodoPago>(initialConfig.metodo);

  // Sincroniza cuando se abre el modal con config existente
  useEffect(() => {
    if (open) {
      setNombre(initialConfig.nombre);
      setCelular(initialConfig.celular);
      setMetodo(initialConfig.metodo);
    }
  }, [open, initialConfig]);

  const isValid = nombre.trim() !== "" && celular.trim().length >= 9;

  function handleSave() {
    if (!isValid) return;
    onSave({
      nombre: nombre.trim(),
      celular: celular.trim(),
      metodo,
    });
  }

  // Solo permite dígitos en el campo celular
  function handleCelularChange(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 9);
    setCelular(digits);
  }

  return (
    <Dialog open={open}>
      <DialogContent showCloseButton={false} onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Datos del recaudador</DialogTitle>
          <DialogDescription>
            Tu nombre y número para que te paguen por Yape o Plin.
            Se guarda en tu navegador.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="nombre">Nombre</Label>
            <Input
              id="nombre"
              placeholder="Ej: Harold"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              autoFocus
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="celular">Celular</Label>
            <Input
              id="celular"
              placeholder="999888777"
              value={celular}
              onChange={(e) => handleCelularChange(e.target.value)}
              inputMode="numeric"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="metodo">Método de pago</Label>
            <Select value={metodo} onValueChange={(v) => setMetodo(v as MetodoPago)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yape">Yape</SelectItem>
                <SelectItem value="plin">Plin</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleSave} disabled={!isValid} className="w-full sm:w-auto">
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
