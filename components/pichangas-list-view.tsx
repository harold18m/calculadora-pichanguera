"use client";

import { useState, useEffect } from "react";
import { PlusIcon, EditIcon, Loader2Icon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Pichanga } from "@/lib/schema";

interface PichangasListViewProps {
  deviceId: string | null;
  onSelect: (pichanga: Pichanga) => void;
  onNew: () => void;
  onDelete?: () => void; // Callback para refrescar después de eliminar
}

function formatSoles(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString("es-PE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PichangasListView({ deviceId, onSelect, onNew, onDelete }: PichangasListViewProps) {
  const [pichangas, setPichangas] = useState<Pichanga[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!deviceId) {
      setLoading(false);
      return;
    }

    async function fetchPichangas() {
      try {
        const res = await fetch(`/api/pichangas?deviceId=${deviceId}`);
        if (res.ok) {
          const data = await res.json();
          setPichangas(data);
        }
      } catch {
        // Silenciar errores
      } finally {
        setLoading(false);
      }
    }

    fetchPichangas();
  }, [deviceId]);

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/pichangas/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setPichangas((prev) => prev.filter((p) => p.id !== id));
        setConfirmDeleteId(null);
        onDelete?.(); // Notificar al padre para refrescar si es necesario
      }
    } catch {
      // Error de red
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Tus pichangas</h2>
          <p className="text-sm text-muted-foreground">
            {pichangas.length === 0
              ? "Crea tu primera pichanga"
              : `${pichangas.length} ${pichangas.length === 1 ? "pichanga guardada" : "pichangas guardadas"}`}
          </p>
        </div>
        <Button onClick={onNew}>
          <PlusIcon className="size-4" />
          Nueva
        </Button>
      </div>

      {pichangas.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              No tienes pichangas guardadas aún
            </p>
            <Button onClick={onNew}>
              <PlusIcon className="size-4" />
              Crear primera pichanga
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {pichangas.map((p) => (
            <Card
              key={p.id}
              className="cursor-pointer hover:bg-accent transition-colors"
              onClick={() => onSelect(p)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg font-semibold">
                        {formatSoles(p.montoRedondeado)}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        x {p.jugadores} jugadores
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(p.createdAt)} · {p.partidos}{" "}
                      {p.partidos === 1 ? "partido" : "partidos"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onSelect(p)}
                      aria-label="Editar"
                    >
                      <EditIcon className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setConfirmDeleteId(p.id)}
                      disabled={deletingId === p.id}
                      aria-label="Eliminar"
                      className="text-destructive hover:text-destructive"
                    >
                      {deletingId === p.id ? (
                        <Loader2Icon className="size-4 animate-spin" />
                      ) : (
                        <Trash2Icon className="size-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog de confirmación */}
      <Dialog open={!!confirmDeleteId} onOpenChange={(open) => {
        if (!open) setConfirmDeleteId(null);
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar pichanga</DialogTitle>
            <DialogDescription>
              ¿Estás seguro? Esta acción no se puede deshacer. Se eliminará la pichanga y su enlace compartible dejará de funcionar.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfirmDeleteId(null)}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => confirmDeleteId && handleDelete(confirmDeleteId)}
              disabled={deletingId !== null}
            >
              {deletingId ? "Eliminando..." : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
