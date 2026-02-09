"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { PichangaCalculado, Extra, Jugador } from "@/hooks/use-pichanga";

interface BreakdownCardProps {
  cancha: number;
  extras: Extra[];
  jugadores: Jugador[];
  partidos: number;
  calculado: PichangaCalculado;
}

function formatSoles(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

export function BreakdownCard({ cancha, extras, jugadores, partidos, calculado }: BreakdownCardProps) {
  const hasData = calculado.totalBruto > 0 && calculado.totalJugadores > 0;

  if (!hasData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Desglose</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Ingresa el costo de cancha, los extras y agrega jugadores para ver el cálculo.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Desglose</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        {/* Líneas de costo */}
        <div className="grid gap-1.5 text-sm">
          {cancha > 0 && (
            <div className="flex justify-between">
              <span>Cancha</span>
              <span className="font-mono">{formatSoles(cancha)}</span>
            </div>
          )}
          {extras
            .filter((e) => e.monto > 0)
            .map((e) => (
              <div key={e.id} className="flex justify-between">
                <span>{e.nombre || "Extra"}</span>
                <span className="font-mono">{formatSoles(e.monto)}</span>
              </div>
            ))}
        </div>

        <Separator />

        {/* Totales */}
        <div className="grid gap-1.5 text-sm">
          <div className="flex justify-between">
            <span>Total</span>
            <span className="font-mono font-medium">{formatSoles(calculado.totalBruto)}</span>
          </div>
          <div className="flex justify-between">
            <span>Jugadores</span>
            <span className="font-mono">{calculado.totalJugadores}</span>
          </div>
          <div className="flex justify-between">
            <span>Partidos</span>
            <span className="font-mono">{partidos}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Exacto por cabeza</span>
            <span className="font-mono">{formatSoles(calculado.montoPorCabeza)}</span>
          </div>
        </div>

        <Separator />

        {/* Monto redondeado */}
        <div className="flex justify-between items-baseline">
          <span className="text-base font-semibold">Cada uno paga</span>
          <span className="text-2xl font-bold font-mono tabular-nums">
            {formatSoles(calculado.montoRedondeado)}
          </span>
        </div>

        {calculado.fondoReserva > 0 && (
          <p className="text-xs text-muted-foreground">
            Fondo de reserva: {formatSoles(calculado.fondoReserva)} (sobra del redondeo, para la próxima)
          </p>
        )}

        {/* Estado de cobro */}
        {calculado.jugadoresPagaron > 0 && (
          <>
            <Separator />
            <div className="grid gap-1.5 text-sm">
              <div className="flex justify-between">
                <span>Pagaron</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                  {calculado.jugadoresPagaron} de {calculado.totalJugadores}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Recaudado</span>
                <span className="font-mono font-medium text-emerald-600 dark:text-emerald-400">
                  {formatSoles(calculado.totalRecaudado)}
                </span>
              </div>
              {calculado.jugadoresPagaron < calculado.totalJugadores && (
                <div className="flex justify-between text-muted-foreground">
                  <span>Falta cobrar</span>
                  <span className="font-mono">
                    {formatSoles(
                      (calculado.totalJugadores - calculado.jugadoresPagaron) * calculado.montoRedondeado
                    )}
                  </span>
                </div>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
