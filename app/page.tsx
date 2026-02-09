"use client";

import { useState, useCallback, useEffect } from "react";
import { SettingsIcon, SaveIcon, RotateCcwIcon, Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCollector } from "@/hooks/use-collector";
import { usePichanga } from "@/hooks/use-pichanga";
import { useDeviceId } from "@/hooks/use-device-id";
import { ConfigModal } from "@/components/config-modal";
import { CostInput } from "@/components/cost-input";
import { ExtrasList } from "@/components/extras-list";
import { PlayersList } from "@/components/players-list";
import { MatchesInput } from "@/components/matches-input";
import { BreakdownCard } from "@/components/breakdown-card";
import { WhatsappOutput } from "@/components/whatsapp-output";
import { HistoryList } from "@/components/history-list";
import { PichangasListView } from "@/components/pichangas-list-view";

export default function Home() {
  const { config, saveConfig, isConfigured, loaded } = useCollector();
  const deviceId = useDeviceId();
  const {
    cancha,
    setCancha,
    extras,
    jugadores,
    partidos,
    setPartidos,
    calculado,
    addExtra,
    updateExtra,
    removeExtra,
    addJugador,
    updateJugador,
    removeJugador,
    togglePago,
    reset,
    loadPichanga,
  } = usePichanga();

  const [showConfig, setShowConfig] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [historyKey, setHistoryKey] = useState(0);
  const [currentPichangaId, setCurrentPichangaId] = useState<string | null>(null);
  const [showListView, setShowListView] = useState(false);

  const hasData = calculado.totalBruto > 0 && calculado.totalJugadores > 0;

  const handleSave = useCallback(async () => {
    if (!deviceId || !isConfigured || !hasData) return;

    setSaving(true);
    try {
      const url = currentPichangaId
        ? `/api/pichangas/${currentPichangaId}`
        : "/api/pichangas";
      const method = currentPichangaId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceId,
          nombreRecaudador: config.nombre,
          celularRecaudador: config.celular,
          metodo: config.metodo,
          cancha,
          extras,
          jugadores: calculado.totalJugadores,
          jugadoresList: jugadores,
          partidos,
          totalBruto: calculado.totalBruto,
          montoPorCabeza: calculado.montoPorCabeza,
          montoRedondeado: calculado.montoRedondeado,
          fondoReserva: calculado.fondoReserva,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const pichangaId = currentPichangaId || data.id;
        setCurrentPichangaId(pichangaId);
        setSaved(true);
        setShareUrl(`${window.location.origin}/pichanga/${pichangaId}`);
        setHistoryKey((k) => k + 1);
        setShowListView(false);
      }
    } catch {
      // Error de red
    } finally {
      setSaving(false);
    }
  }, [deviceId, isConfigured, hasData, config, cancha, extras, jugadores, partidos, calculado, currentPichangaId]);

  const handleNewPichanga = useCallback(() => {
    reset();
    setSaved(false);
    setShareUrl(null);
    setCurrentPichangaId(null);
    setShowListView(false);
  }, [reset]);

  const handleSelectPichanga = useCallback(async (pichanga: any) => {
    loadPichanga({
      cancha: pichanga.cancha,
      extrasJson: pichanga.extrasJson,
      jugadoresJson: pichanga.jugadoresJson || "[]",
      partidos: pichanga.partidos,
    });
    setCurrentPichangaId(pichanga.id);
    setShareUrl(`${window.location.origin}/pichanga/${pichanga.id}`);
    setShowListView(false);
    setSaved(true);
  }, [loadPichanga]);

  // Mostrar lista si no hay datos y no hay pichanga cargada
  useEffect(() => {
    if (loaded && isConfigured && !hasData && !currentPichangaId) {
      setShowListView(true);
    }
  }, [loaded, isConfigured, hasData, currentPichangaId]);

  if (!loaded) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <div className="size-6 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent" />
      </div>
    );
  }

  const modalOpen = !isConfigured || showConfig;

  return (
    <div className="min-h-svh bg-background">
      <ConfigModal
        open={modalOpen}
        initialConfig={config}
        onSave={(newConfig) => {
          saveConfig(newConfig);
          setShowConfig(false);
        }}
      />

      <div className="mx-auto max-w-md px-4 py-6 sm:py-10">
        {/* Vista de lista inicial */}
        {showListView && isConfigured && (
          <>
            <header className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-xl font-bold tracking-tight">Calculadora Pichanguera</h1>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Liquida la cuenta en segundos
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowConfig(true)}
                aria-label="Configurar recaudador"
              >
                <SettingsIcon className="size-5" />
              </Button>
            </header>

            <PichangasListView
              deviceId={deviceId}
              onSelect={handleSelectPichanga}
              onNew={handleNewPichanga}
              onDelete={() => {
                setHistoryKey((k) => k + 1);
              }}
            />

            <footer className="mt-10 text-center text-xs text-muted-foreground">
              Hecho para los que organizan la pichanga
            </footer>
          </>
        )}

        {/* Vista del formulario */}
        {!showListView && (
          <>
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl font-bold tracking-tight">Calculadora Pichanguera</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Liquida la cuenta en segundos
            </p>
          </div>
          <div className="flex gap-1">
            {hasData && (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleNewPichanga}
                aria-label="Nueva pichanga"
              >
                <RotateCcwIcon className="size-5" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowConfig(true)}
              aria-label="Configurar recaudador"
            >
              <SettingsIcon className="size-5" />
            </Button>
          </div>
        </header>

        {/* Recaudador actual */}
        {isConfigured && (
          <div className="mb-6 rounded-lg bg-muted/50 border px-4 py-3">
            <p className="text-xs text-muted-foreground">Recaudador</p>
            <p className="text-sm font-medium">
              {config.nombre} · {config.celular} · {config.metodo === "yape" ? "Yape" : "Plin"}
            </p>
          </div>
        )}

        {/* Formulario */}
        <div className="grid gap-6 mb-8">
          <CostInput value={cancha} onChange={setCancha} />
          <ExtrasList
            extras={extras}
            onAdd={addExtra}
            onUpdate={updateExtra}
            onRemove={removeExtra}
          />
          <PlayersList
            jugadores={jugadores}
            onAdd={addJugador}
            onUpdate={updateJugador}
            onRemove={removeJugador}
            onTogglePago={togglePago}
            montoRedondeado={calculado.montoRedondeado}
          />
          <MatchesInput value={partidos} onChange={setPartidos} />
        </div>

        {/* Resultados */}
        <div className="grid gap-4">
          <BreakdownCard
            cancha={cancha}
            extras={extras}
            jugadores={jugadores}
            partidos={partidos}
            calculado={calculado}
          />

          {isConfigured && (
            <WhatsappOutput
              config={config}
              cancha={cancha}
              extras={extras}
              jugadores={jugadores}
              partidos={partidos}
              calculado={calculado}
              shareUrl={shareUrl}
            />
          )}

          {/* Botones de acción */}
          {hasData && isConfigured && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <Loader2Icon className="size-4 animate-spin" />
                ) : (
                  <SaveIcon className="size-4" />
                )}
                {saving
                  ? "Guardando..."
                  : currentPichangaId
                    ? "Actualizar"
                    : "Guardar y generar enlace"}
              </Button>
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setShowListView(true)}
              >
                <RotateCcwIcon className="size-4" />
                Ver lista
              </Button>
            </div>
          )}

          {/* Historial */}
          <HistoryList deviceId={deviceId} refreshKey={historyKey} />
        </div>

            {/* Footer */}
            <footer className="mt-10 text-center text-xs text-muted-foreground">
              Hecho para los que organizan la pichanga
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
