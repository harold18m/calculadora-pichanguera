import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const pichangas = sqliteTable("pichangas", {
  id: text("id").primaryKey(), // UUID generado en el server
  deviceId: text("device_id").notNull(),
  nombreRecaudador: text("nombre_recaudador").notNull(),
  celularRecaudador: text("celular_recaudador").notNull(),
  metodo: text("metodo").notNull(), // "yape" | "plin"
  cancha: real("cancha").notNull(),
  extrasJson: text("extras_json").notNull(), // JSON serializado de Extra[]
  jugadores: integer("jugadores").notNull(),
  jugadoresJson: text("jugadores_json"), // JSON serializado de Jugador[] (nombre + pagado)
  partidos: integer("partidos").notNull().default(1),
  totalBruto: real("total_bruto").notNull(),
  montoPorCabeza: real("monto_por_cabeza").notNull(),
  montoRedondeado: real("monto_redondeado").notNull(),
  fondoReserva: real("fondo_reserva").notNull(),
  createdAt: text("created_at").notNull(), // ISO 8601
});

export type Pichanga = typeof pichangas.$inferSelect;
export type NewPichanga = typeof pichangas.$inferInsert;
