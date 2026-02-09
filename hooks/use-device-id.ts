"use client";

import { useState, useEffect } from "react";

const STORAGE_KEY = "pichanguera-device-id";

function generateUUID(): string {
  // crypto.randomUUID() disponible en todos los navegadores modernos
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback para navegadores sin crypto.randomUUID
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function useDeviceId() {
  const [deviceId, setDeviceId] = useState<string | null>(null);

  useEffect(() => {
    try {
      let id = localStorage.getItem(STORAGE_KEY);
      if (!id) {
        id = generateUUID();
        localStorage.setItem(STORAGE_KEY, id);
      }
      setDeviceId(id);
    } catch {
      // Si localStorage no está disponible, genera un ID temporal
      setDeviceId(generateUUID());
    }
  }, []);

  return deviceId;
}
