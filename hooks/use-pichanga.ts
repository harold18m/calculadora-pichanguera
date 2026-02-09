"use client";

import { useState, useMemo, useCallback } from "react";

export interface Extra {
  id: string;
  nombre: string;
  monto: number;
}

export interface Jugador {
  id: string;
  nombre: string;
  pagado: boolean;
}

export interface PichangaCalculado {
  totalBruto: number;
  montoPorCabeza: number;
  montoRedondeado: number;
  fondoReserva: number;
  totalJugadores: number;
  jugadoresPagaron: number;
  totalRecaudado: number;
}

let counter = 0;
function generateId(prefix: string) {
  return `${prefix}-${Date.now()}-${++counter}`;
}

export function usePichanga() {
  const [cancha, setCancha] = useState<number>(0);
  const [extras, setExtras] = useState<Extra[]>([]);
  const [jugadores, setJugadores] = useState<Jugador[]>([]);
  const [partidos, setPartidos] = useState<number>(1);

  const calculado = useMemo<PichangaCalculado>(() => {
    const totalExtras = extras.reduce((sum, e) => sum + (e.monto || 0), 0);
    const totalBruto = (cancha || 0) + totalExtras;
    const totalJugadores = jugadores.length;
    const jugadoresPagaron = jugadores.filter((j) => j.pagado).length;

    if (totalJugadores <= 0 || totalBruto <= 0) {
      return {
        totalBruto,
        montoPorCabeza: 0,
        montoRedondeado: 0,
        fondoReserva: 0,
        totalJugadores,
        jugadoresPagaron,
        totalRecaudado: 0,
      };
    }

    const montoPorCabeza = totalBruto / totalJugadores;
    const montoRedondeado = Math.ceil(montoPorCabeza);
    const fondoReserva = montoRedondeado * totalJugadores - totalBruto;
    const totalRecaudado = montoRedondeado * jugadoresPagaron;

    return {
      totalBruto,
      montoPorCabeza,
      montoRedondeado,
      fondoReserva,
      totalJugadores,
      jugadoresPagaron,
      totalRecaudado,
    };
  }, [cancha, extras, jugadores]);

  // -- Extras --
  const addExtra = useCallback(() => {
    setExtras((prev) => [...prev, { id: generateId("extra"), nombre: "", monto: 0 }]);
  }, []);

  const updateExtra = useCallback((id: string, field: "nombre" | "monto", value: string | number) => {
    setExtras((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
  }, []);

  const removeExtra = useCallback((id: string) => {
    setExtras((prev) => prev.filter((e) => e.id !== id));
  }, []);

  // -- Jugadores --
  const addJugador = useCallback((nombre?: string) => {
    setJugadores((prev) => [
      ...prev,
      { id: generateId("jugador"), nombre: nombre || "", pagado: false },
    ]);
  }, []);

  const updateJugador = useCallback((id: string, nombre: string) => {
    setJugadores((prev) =>
      prev.map((j) => (j.id === id ? { ...j, nombre } : j))
    );
  }, []);

  const removeJugador = useCallback((id: string) => {
    setJugadores((prev) => prev.filter((j) => j.id !== id));
  }, []);

  const togglePago = useCallback((id: string) => {
    setJugadores((prev) =>
      prev.map((j) => (j.id === id ? { ...j, pagado: !j.pagado } : j))
    );
  }, []);

  const reset = useCallback(() => {
    setCancha(0);
    setExtras([]);
    setJugadores([]);
    setPartidos(1);
  }, []);

  const loadPichanga = useCallback((data: {
    cancha: number;
    extrasJson: string;
    jugadoresJson: string;
    partidos: number;
  }) => {
    setCancha(data.cancha || 0);
    setExtras(JSON.parse(data.extrasJson || "[]"));
    setJugadores(JSON.parse(data.jugadoresJson || "[]"));
    setPartidos(data.partidos || 1);
  }, []);

  return {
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
  };
}
