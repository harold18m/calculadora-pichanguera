import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { pichangas } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";

// GET /api/pichangas?deviceId=xxx
export async function GET(request: NextRequest) {
  const deviceId = request.nextUrl.searchParams.get("deviceId");

  if (!deviceId) {
    return NextResponse.json({ error: "deviceId requerido" }, { status: 400 });
  }

  try {
    const db = getDb();
    const results = await db
      .select()
      .from(pichangas)
      .where(eq(pichangas.deviceId, deviceId))
      .orderBy(desc(pichangas.createdAt))
      .limit(50);

    return NextResponse.json(results);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error interno";
    console.error("Error al leer pichangas:", message);

    // Si Turso no está configurado, devolver array vacío (no un 500)
    if (message.includes("TURSO_DATABASE_URL")) {
      return NextResponse.json([]);
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST /api/pichangas
export async function POST(request: NextRequest) {
  try {
    const db = getDb();
    const body = await request.json();

    const {
      deviceId,
      nombreRecaudador,
      celularRecaudador,
      metodo,
      cancha,
      extras,
      jugadores,
      jugadoresList,
      partidos,
      totalBruto,
      montoPorCabeza,
      montoRedondeado,
      fondoReserva,
    } = body;

    // Validación básica
    if (!deviceId || !nombreRecaudador || !celularRecaudador || !metodo) {
      return NextResponse.json(
        { error: "Faltan campos obligatorios" },
        { status: 400 }
      );
    }

    if (typeof cancha !== "number" || typeof jugadores !== "number" || jugadores <= 0) {
      return NextResponse.json(
        { error: "Datos numéricos inválidos" },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();

    const newPichanga = {
      id,
      deviceId,
      nombreRecaudador,
      celularRecaudador,
      metodo,
      cancha,
      extrasJson: JSON.stringify(extras || []),
      jugadores,
      jugadoresJson: JSON.stringify(jugadoresList || []),
      partidos: partidos || 1,
      totalBruto,
      montoPorCabeza,
      montoRedondeado,
      fondoReserva,
      createdAt: new Date().toISOString(),
    };

    await db.insert(pichangas).values(newPichanga);

    return NextResponse.json(newPichanga, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error interno";
    console.error("Error al guardar pichanga:", message);

    if (message.includes("TURSO_DATABASE_URL")) {
      return NextResponse.json(
        { error: "Base de datos no configurada. Revisa tu .env.local" },
        { status: 503 }
      );
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
