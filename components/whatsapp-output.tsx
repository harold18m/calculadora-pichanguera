"use client";

import { useState } from "react";
import { CopyIcon, CheckIcon, Share2Icon, LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CollectorConfig } from "@/hooks/use-collector";
import type { PichangaCalculado, Extra } from "@/hooks/use-pichanga";

interface WhatsappOutputProps {
  config: CollectorConfig;
  cancha: number;
  extras: Extra[];
  jugadores: number;
  partidos: number;
  calculado: PichangaCalculado;
  shareUrl?: string | null;
}

function formatSoles(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

function buildMessage(
  config: CollectorConfig,
  cancha: number,
  extras: Extra[],
  jugadores: number,
  partidos: number,
  calculado: PichangaCalculado,
  shareUrl?: string | null
): string {
  const lines: string[] = [];

  lines.push(`⚽ PICHANGA - Liquidación (${partidos} ${partidos === 1 ? "partido" : "partidos"})`);
  lines.push("");
  lines.push("📋 Desglose:");

  if (cancha > 0) {
    lines.push(`• Cancha: ${formatSoles(cancha)}`);
  }

  extras
    .filter((e) => e.monto > 0)
    .forEach((e) => {
      lines.push(`• ${e.nombre || "Extra"}: ${formatSoles(e.monto)}`);
    });

  lines.push("─────────────");
  lines.push(`💰 Total: ${formatSoles(calculado.totalBruto)}`);
  lines.push(`👥 Jugadores: ${jugadores}`);
  lines.push(`💵 Cada uno paga: ${formatSoles(calculado.montoRedondeado)}`);
  lines.push("");

  const metodoLabel = config.metodo === "yape" ? "Yape" : "Plin";
  lines.push(`📱 Pagar por ${metodoLabel} a:`);
  lines.push(`${config.nombre} - ${config.celular}`);

  if (calculado.fondoReserva > 0) {
    lines.push("");
    lines.push(`🏦 Fondo de reserva: ${formatSoles(calculado.fondoReserva)}`);
    lines.push("(se acumula para la próxima)");
  }

  if (shareUrl) {
    lines.push("");
    lines.push(`📊 Ver detalle: ${shareUrl}`);
  }

  return lines.join("\n");
}

export function WhatsappOutput({
  config,
  cancha,
  extras,
  jugadores,
  partidos,
  calculado,
  shareUrl,
}: WhatsappOutputProps) {
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const hasData = calculado.totalBruto > 0 && jugadores > 0;

  if (!hasData) return null;

  const message = buildMessage(config, cancha, extras, jugadores, partidos, calculado, shareUrl);

  async function copyToClipboard(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
  }

  async function handleCopy() {
    await copyToClipboard(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleCopyLink() {
    if (!shareUrl) return;
    await copyToClipboard(shareUrl);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  }

  function handleShare() {
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/?text=${encoded}`, "_blank");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Mensaje para WhatsApp</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <pre className="whitespace-pre-wrap text-sm font-mono bg-muted/50 rounded-lg p-4 border text-foreground leading-relaxed">
          {message}
        </pre>

        {shareUrl && (
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={handleCopyLink}
          >
            {linkCopied ? (
              <CheckIcon className="size-4" />
            ) : (
              <LinkIcon className="size-4" />
            )}
            {linkCopied ? "Enlace copiado" : "Copiar enlace de la pichanga"}
          </Button>
        )}

        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleCopy}
          >
            {copied ? (
              <CheckIcon className="size-4" />
            ) : (
              <CopyIcon className="size-4" />
            )}
            {copied ? "Copiado" : "Copiar"}
          </Button>
          <Button
            className="flex-1"
            onClick={handleShare}
          >
            <Share2Icon className="size-4" />
            Enviar por WhatsApp
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
