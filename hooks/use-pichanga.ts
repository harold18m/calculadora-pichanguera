"use client";

import { useState, useMemo, useCallback } from "react";

export interface Extra {
  id: string;
  nombre: string;
  monto: number;
}

export interface PichangaCalculado {
  totalBruto: number;
  montoPorCabeza: number;
  montoRedondeado: number;
  fondoReserva: number;
}

export interface PichangaState {
  cancha: number;
  extras: Extra[];
  jugadores: number;
}

let extraCounter = 0;
function generateId() {
  return `extra-${Date.now()}-${++extraCounter}`;
}

export function usePichanga() {
  const [cancha, setCancha] = useState<number>(0);
  const [extras, setExtras] = useState<Extra[]>([]);
  const [jugadores, setJugadores] = useState<number>(0);
  const [partidos, setPartidos] = useState<number>(1);

  const calculado = useMemo<PichangaCalculado>(() => {
    const totalExtras = extras.reduce((sum, e) => sum + (e.monto || 0), 0);
    const totalBruto = (cancha || 0) + totalExtras;

    if (jugadores <= 0 || totalBruto <= 0) {
      return {
        totalBruto,
        montoPorCabeza: 0,
        montoRedondeado: 0,
        fondoReserva: 0,
      };
    }

    const montoPorCabeza = totalBruto / jugadores;
    const montoRedondeado = Math.ceil(montoPorCabeza);
    const fondoReserva = montoRedondeado * jugadores - totalBruto;

    return { totalBruto, montoPorCabeza, montoRedondeado, fondoReserva };
  }, [cancha, extras, jugadores]);

  const addExtra = useCallback(() => {
    setExtras((prev) => [...prev, { id: generateId(), nombre: "", monto: 0 }]);
  }, []);

  const updateExtra = useCallback((id: string, field: "nombre" | "monto", value: string | number) => {
    setExtras((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
  }, []);

  const removeExtra = useCallback((id: string) => {
    setExtras((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const reset = useCallback(() => {
    setCancha(0);
    setExtras([]);
    setJugadores(0);
    setPartidos(1);
  }, []);

  return {
    cancha,
    setCancha,
    extras,
    jugadores,
    setJugadores,
    partidos,
    setPartidos,
    calculado,
    addExtra,
    updateExtra,
    removeExtra,
    reset,
  };
}
