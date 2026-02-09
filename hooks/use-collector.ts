"use client";

import { useState, useEffect, useCallback } from "react";

export type MetodoPago = "yape" | "plin";

export interface CollectorConfig {
  nombre: string;
  celular: string;
  metodo: MetodoPago;
}

const STORAGE_KEY = "pichanguera-collector";

const DEFAULT_CONFIG: CollectorConfig = {
  nombre: "",
  celular: "",
  metodo: "yape",
};

export function useCollector() {
  const [config, setConfig] = useState<CollectorConfig>(DEFAULT_CONFIG);
  const [loaded, setLoaded] = useState(false);

  // Lee localStorage después del mount para evitar mismatch SSR/client
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as CollectorConfig;
        setConfig(parsed);
      }
    } catch {
      // localStorage no disponible o JSON corrupto -- usa defaults
    }
    setLoaded(true);
  }, []);

  const saveConfig = useCallback((newConfig: CollectorConfig) => {
    setConfig(newConfig);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
    } catch {
      // Silenciar errores de storage (modo privado en Safari, etc.)
    }
  }, []);

  const isConfigured = loaded && config.nombre.trim() !== "" && config.celular.trim() !== "";

  return { config, saveConfig, isConfigured, loaded };
}
