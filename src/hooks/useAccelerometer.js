import { useCallback, useEffect, useRef, useState } from "react";
import { Motion } from "@capacitor/motion";

const DURATION_MS = 3000;

export default function useAccelerometer() {
  const [reading, setReading] = useState(null); // valores en vivo
  const [sample, setSample] = useState(null); // última muestra válida guardada
  const [status, setStatus] = useState("idle"); // idle | listening | done | error
  const [error, setError] = useState(null);

  const handleRef = useRef(null);
  const timerRef = useRef(null);
  const lastRef = useRef(null);
  const runRef = useRef(0);

  const stop = useCallback(async () => {
    clearTimeout(timerRef.current);
    const handle = handleRef.current;
    handleRef.current = null;
    if (handle) await handle.remove();
  }, []);

  const capture = useCallback(async () => {
    const run = ++runRef.current;
    await stop();
    lastRef.current = null;
    setReading(null);
    setSample(null);
    setError(null);
    setStatus("listening");

    try {
      const handle = await Motion.addListener("accel", (event) => {
        const a = event.accelerationIncludingGravity;
        if (!a || ![a.x, a.y, a.z].every(Number.isFinite)) return;
        const value = { x: a.x, y: a.y, z: a.z };
        lastRef.current = value;
        setReading(value);
      });

      if (run !== runRef.current) {
        await handle.remove();
        return;
      }
      handleRef.current = handle;

      timerRef.current = setTimeout(async () => {
        await stop();
        if (run !== runRef.current) return;
        if (lastRef.current) {
          setSample(lastRef.current);
          setStatus("done");
        } else {
          setError("No se recibieron datos del acelerómetro. Mueve el teléfono e intenta de nuevo.");
          setStatus("error");
        }
      }, DURATION_MS);
    } catch {
      if (run !== runRef.current) return;
      setError("No se pudo acceder al acelerómetro de este dispositivo.");
      setStatus("error");
    }
  }, [stop]);

  const reset = useCallback(() => {
    runRef.current++;
    stop();
    lastRef.current = null;
    setReading(null);
    setSample(null);
    setError(null);
    setStatus("idle");
  }, [stop]);

  // Al salir de la pantalla, detener la escucha
  useEffect(() => {
    return () => {
      runRef.current++;
      stop();
    };
  }, [stop]);

  return { reading, sample, status, error, capture, reset };
}