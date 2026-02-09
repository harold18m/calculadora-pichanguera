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
