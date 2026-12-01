import { useCallback, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";
import { PointContext } from "./PointContext";
import { getWeather, getElevation } from "../services/openMeteo";

async function getPosition() {
  if (Capacitor.isNativePlatform()) {
    const perm = await Geolocation.requestPermissions();
    if (perm.location !== "granted" && perm.coarseLocation !== "granted") {
      const e = new Error("denied");
      e.code = 1;
      throw e;
    }
  }
  return Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 });
}

export default function PointProvider({ children }) {
  const [point, setPoint] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | locating | fetching | ready | error
  const [error, setError] = useState(null); // { kind: "location" | "data", message }
  const requestRef = useRef(0);

  const loadData = useCallback(async (base, requestId) => {
    setStatus("fetching");
    try {
      const [weather, elevation] = await Promise.all([
        getWeather(base.lat, base.lon),
        getElevation(base.lat, base.lon),
      ]);
      if (requestId !== requestRef.current) return;
      setPoint({ ...base, ...weather, elevation });
      setStatus("ready");
    } catch {
      if (requestId !== requestRef.current) return;
      setError({
        kind: "data",
        message: "No se pudo consultar el clima o la elevación. Revisa tu conexión e intenta de nuevo.",
      });
      setStatus("error");
    }
  }, []);

  const locate = useCallback(async () => {
    const requestId = ++requestRef.current;
    setStatus("locating");
    setError(null);
    try {
      const pos = await getPosition();
      if (requestId !== requestRef.current) return;
      const base = {
        id: requestId,
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
        temperatura_c: null,
        humedad_pct: null,
        elevation: null,
      };
      setPoint(base);
      await loadData(base, requestId);
    } catch (err) {
      if (requestId !== requestRef.current) return;
      const denied = err?.code === 1 || /denied|permission/i.test(err?.message ?? "");
      setError({
        kind: "location",
        message: denied
          ? "Permiso de ubicación denegado. Actívalo en los ajustes del dispositivo e intenta de nuevo."
          : "No se pudo obtener tu ubicación. Intenta de nuevo.",
      });
      setStatus("error");
    }
  }, [loadData]);

  const retry = useCallback(() => {
    if (error?.kind === "data" && point) {
      setError(null);
      loadData(point, requestRef.current);
    } else {
      locate();
    }
  }, [error, point, loadData, locate]);

  return (
    <PointContext.Provider value={{ point, status, error, locate, retry }}>
      {children}
    </PointContext.Provider>
  );
}