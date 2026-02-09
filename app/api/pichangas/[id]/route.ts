import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { pichangas } from "@/lib/schema";
import { eq } from "drizzle-orm";

// GET /api/pichangas/[id] -- público, cualquiera con el link puede ver
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  }

  try {
    const db = getDb();
    const results = await db
      .select()
      .from(pichangas)
      .where(eq(pichangas.id, id))
      .limit(1);

    if (results.length === 0) {
      return NextResponse.json({ error: "Pichanga no encontrada" }, { status: 404 });
    }

    return NextResponse.json(results[0]);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error interno";
    console.error("Error al leer pichanga:", message);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

// PUT /api/pichangas/[id] -- actualizar pichanga existente
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  }

  try {
    const db = getDb();
    const body = await request.json();

    const {
      cancha,
      extras,
      jugadoresList,
      jugadores,
      partidos,
      totalBruto,
      montoPorCabeza,
      montoRedondeado,
      fondoReserva,
    } = body;

    // Verificar que existe
    const existing = await db
      .select()
      .from(pichangas)
      .where(eq(pichangas.id, id))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: "Pichanga no encontrada" }, { status: 404 });
    }

    // Actualizar
    await db
      .update(pichangas)
      .set({
        cancha,
        extrasJson: JSON.stringify(extras || []),
        jugadoresJson: JSON.stringify(jugadoresList || []),
        jugadores,
        partidos: partidos || 1,
        totalBruto,
        montoPorCabeza,
        montoRedondeado,
        fondoReserva,
      })
      .where(eq(pichangas.id, id));

    // Devolver la pichanga actualizada
    const updated = await db
      .select()
      .from(pichangas)
      .where(eq(pichangas.id, id))
      .limit(1);

    return NextResponse.json(updated[0]);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error interno";
    console.error("Error al actualizar pichanga:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE /api/pichangas/[id] -- eliminar pichanga
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  }

  try {
    const db = getDb();

    // Verificar que existe
    const existing = await db
      .select()
      .from(pichangas)
      .where(eq(pichangas.id, id))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: "Pichanga no encontrada" }, { status: 404 });
    }

    // Eliminar
    await db.delete(pichangas).where(eq(pichangas.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error interno";
    console.error("Error al eliminar pichanga:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
