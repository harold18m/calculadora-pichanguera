import { notFound } from "next/navigation";
import { getDb } from "@/lib/db";
import { pichangas } from "@/lib/schema";
import { eq } from "drizzle-orm";
import type { Metadata } from "next";

interface Extra {
  nombre: string;
  monto: number;
}

interface Jugador {
  id: string;
  nombre: string;
  pagado: boolean;
}

function formatSoles(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;

  try {
    const db = getDb();
    const results = await db
      .select()
      .from(pichangas)
      .where(eq(pichangas.id, id))
      .limit(1);

    if (results.length === 0) {
      return { title: "Pichanga no encontrada" };
    }

    const p = results[0];
    return {
      title: `Pichanga - ${formatSoles(p.montoRedondeado)} por cabeza`,
      description: `${p.jugadores} jugadores · ${p.partidos} ${p.partidos === 1 ? "partido" : "partidos"} · Total: ${formatSoles(p.totalBruto)}`,
    };
  } catch {
    return { title: "Pichanga" };
  }
}

export default async function PichangaPage({ params }: PageProps) {
  const { id } = await params;

  let pichanga;
  try {
    const db = getDb();
    const results = await db
      .select()
      .from(pichangas)
      .where(eq(pichangas.id, id))
      .limit(1);

    if (results.length === 0) {
      notFound();
    }

    pichanga = results[0];
  } catch {
    notFound();
  }

  const extras: Extra[] = JSON.parse(pichanga.extrasJson || "[]");
  const jugadoresList: Jugador[] = JSON.parse(pichanga.jugadoresJson || "[]");
  const metodoLabel = pichanga.metodo === "yape" ? "Yape" : "Plin";

  const pagaron = jugadoresList.filter((j) => j.pagado);
  const deben = jugadoresList.filter((j) => !j.pagado);

  return (
    <div className="min-h-svh bg-background">
      <div className="mx-auto max-w-md px-4 py-8 sm:py-12">
        {/* Header */}
        <div className="text-center mb-8">
          <p className="text-3xl mb-2">⚽</p>
          <h1 className="text-xl font-bold tracking-tight">Liquidación de Pichanga</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {formatDate(pichanga.createdAt)} · {pichanga.partidos}{" "}
            {pichanga.partidos === 1 ? "partido" : "partidos"}
          </p>
        </div>

        {/* Monto destacado */}
        <div className="rounded-2xl bg-primary text-primary-foreground text-center py-8 px-6 mb-6">
          <p className="text-sm opacity-80 mb-1">Cada uno paga</p>
          <p className="text-4xl font-bold font-mono tabular-nums">
            {formatSoles(pichanga.montoRedondeado)}
          </p>
        </div>

        {/* Método de pago */}
        <div className="rounded-xl border bg-card p-5 mb-4 text-center">
          <p className="text-xs text-muted-foreground mb-1">
            Pagar por {metodoLabel} a
          </p>
          <p className="text-lg font-semibold">{pichanga.nombreRecaudador}</p>
          <p className="text-2xl font-mono font-bold tracking-wider mt-1">
            {pichanga.celularRecaudador}
          </p>
        </div>

        {/* Lista de jugadores */}
        {jugadoresList.length > 0 && (
          <div className="rounded-xl border bg-card p-5 mb-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold">Jugadores</h2>
              <span className="text-xs text-muted-foreground">
                {pagaron.length} de {jugadoresList.length} pagaron
              </span>
            </div>

            {/* Barra de progreso */}
            <div className="h-2 rounded-full bg-muted overflow-hidden mb-4">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{
                  width: `${jugadoresList.length > 0 ? (pagaron.length / jugadoresList.length) * 100 : 0}%`,
                }}
              />
            </div>

            <div className="grid gap-1.5">
              {deben.length > 0 && deben.some((j) => j.nombre.trim()) && (
                <>
                  <p className="text-xs text-muted-foreground font-medium mt-1">Deben</p>
                  {deben.map((j) => (
                    <div key={j.id} className="flex items-center justify-between text-sm py-1">
                      <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-amber-500" />
                        <span>{j.nombre || "Sin nombre"}</span>
                      </div>
                      <span className="font-mono text-muted-foreground">
                        {formatSoles(pichanga.montoRedondeado)}
                      </span>
                    </div>
                  ))}
                </>
              )}

              {pagaron.length > 0 && pagaron.some((j) => j.nombre.trim()) && (
                <>
                  <p className="text-xs text-muted-foreground font-medium mt-2">Pagaron</p>
                  {pagaron.map((j) => (
                    <div key={j.id} className="flex items-center justify-between text-sm py-1">
                      <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-emerald-500" />
                        <span className="text-muted-foreground line-through">{j.nombre || "Sin nombre"}</span>
                      </div>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400">
                        {formatSoles(pichanga.montoRedondeado)}
                      </span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        )}

        {/* Desglose */}
        <div className="rounded-xl border bg-card p-5 mb-4">
          <h2 className="text-sm font-semibold mb-3">Desglose</h2>

          <div className="grid gap-2 text-sm">
            {pichanga.cancha > 0 && (
              <div className="flex justify-between">
                <span>Cancha</span>
                <span className="font-mono">{formatSoles(pichanga.cancha)}</span>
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

            <div className="border-t my-1" />

            <div className="flex justify-between font-medium">
              <span>Total</span>
              <span className="font-mono">{formatSoles(pichanga.totalBruto)}</span>
            </div>
            <div className="flex justify-between">
              <span>Jugadores</span>
              <span className="font-mono">{pichanga.jugadores}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Exacto por cabeza</span>
              <span className="font-mono">{formatSoles(pichanga.montoPorCabeza)}</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Redondeado</span>
              <span className="font-mono">{formatSoles(pichanga.montoRedondeado)}</span>
            </div>
          </div>

          {pichanga.fondoReserva > 0 && (
            <p className="text-xs text-muted-foreground mt-3">
              Fondo de reserva: {formatSoles(pichanga.fondoReserva)} (sobra del
              redondeo, para la próxima)
            </p>
          )}
        </div>

        {/* Footer */}
        <footer className="text-center text-xs text-muted-foreground mt-8">
          Calculadora Pichanguera
        </footer>
      </div>
    </div>
  );
}
