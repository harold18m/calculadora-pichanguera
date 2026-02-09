"use client";

import { useState, useEffect, useCallback } from "react";
import { HistoryIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Pichanga } from "@/lib/schema";

interface HistoryListProps {
  deviceId: string | null;
  refreshKey: number; // cambia cuando se guarda una pichanga nueva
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

interface Extra {
  nombre: string;
  monto: number;
}

export function HistoryList({ deviceId, refreshKey }: HistoryListProps) {
  const [pichangas, setPichangas] = useState<Pichanga[]>([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    if (!deviceId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/pichangas?deviceId=${deviceId}`);
      if (res.ok) {
        const data = await res.json();
        setPichangas(data);
      }
    } catch {
      // Silenciar errores de red
    } finally {
      setLoading(false);
    }
  }, [deviceId]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory, refreshKey]);

  if (!deviceId || pichangas.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center justify-between w-full text-left"
        >
          <CardTitle className="text-base flex items-center gap-2">
            <HistoryIcon className="size-4" />
            Historial ({pichangas.length})
          </CardTitle>
          {expanded ? (
            <ChevronUpIcon className="size-4 text-muted-foreground" />
          ) : (
            <ChevronDownIcon className="size-4 text-muted-foreground" />
          )}
        </button>
      </CardHeader>

      {expanded && (
        <CardContent className="grid gap-3 pt-0">
          {loading && (
            <p className="text-sm text-muted-foreground">Cargando...</p>
          )}

          {pichangas.map((p) => {
            const extras: Extra[] = JSON.parse(p.extrasJson || "[]");
            const isExpanded = expandedItem === p.id;

            return (
              <div key={p.id} className="rounded-lg border p-3">
                <button
                  onClick={() => setExpandedItem(isExpanded ? null : p.id)}
                  className="flex items-center justify-between w-full text-left"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {formatSoles(p.montoRedondeado)} x {p.jugadores} jugadores
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(p.createdAt)} · {p.partidos} {p.partidos === 1 ? "partido" : "partidos"}
                    </p>
                  </div>
                  <span className="text-sm font-mono font-semibold">
                    {formatSoles(p.totalBruto)}
                  </span>
                </button>

                {isExpanded && (
                  <div className="mt-3 pt-3 border-t">
                    <div className="grid gap-1 text-xs">
                      {p.cancha > 0 && (
                        <div className="flex justify-between">
                          <span>Cancha</span>
                          <span className="font-mono">{formatSoles(p.cancha)}</span>
                        </div>
                      )}
                      {extras
                        .filter((e) => e.monto > 0)
                        .map((e, i) => (
                          <div key={i} className="flex justify-between">
                            <span>{e.nombre || "Extra"}</span>
                            <span className="font-mono">{formatSoles(e.monto)}</span>
                          </div>
                        ))}
                      <Separator className="my-1" />
                      <div className="flex justify-between font-medium">
                        <span>Cada uno pagó</span>
                        <span className="font-mono">{formatSoles(p.montoRedondeado)}</span>
                      </div>
                      {p.fondoReserva > 0 && (
                        <div className="flex justify-between text-muted-foreground">
                          <span>Fondo reserva</span>
                          <span className="font-mono">{formatSoles(p.fondoReserva)}</span>
                        </div>
                      )}
                      <p className="text-muted-foreground mt-1">
                        Recaudó: {p.nombreRecaudador} · {p.metodo === "yape" ? "Yape" : "Plin"}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      )}
    </Card>
  );
}
