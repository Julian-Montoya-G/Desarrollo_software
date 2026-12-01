import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import usePoint from "../hooks/usePoint";
import useReportes from "../hooks/useReportes";
import useAccelerometer from "../hooks/useAccelerometer";
import { insertReporte } from "../services/reportes";
import "./NewReport.css";

const CATEGORIAS = ["Obstáculo", "Infraestructura", "Otro"];
const STEPS = ["Ubicación", "Movimiento", "Hallazgo"];

export default function NewReport() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { point, status, error, locate, retry } = usePoint();
  const { add } = useReportes();
  const accel = useAccelerometer();

  const [step, setStep] = useState(1);
  const [categoria, setCategoria] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);

  const locationReady = status === "ready";
  const locationBusy = status === "locating" || status === "fetching";
  const hallazgoReady = categoria !== "" && descripcion.trim() !== "";
  const canSave = locationReady && !!accel.sample && hallazgoReady && !saving;
  const shown = accel.status === "listening" ? accel.reading : accel.sample;

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    setSaveError("");
    try {
      const row = await insertReporte({
        user_id: user.id,
        categoria,
        descripcion: descripcion.trim(),
        latitud: point.lat,
        longitud: point.lon,
        accel_x: accel.sample.x,
        accel_y: accel.sample.y,
        accel_z: accel.sample.z,
        elevation: point.elevation,
        temperatura_c: point.temperatura_c,
        humedad_pct: point.humedad_pct,
      });
      add(row);
      setSaved(true);
    } catch {
      setSaveError("No se pudo guardar el reporte. Revisa tu conexión e intenta de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const startAnother = () => {
    setStep(1);
    setCategoria("");
    setDescripcion("");
    setSaveError("");
    accel.reset();
    setSaved(false);
  };

  if (saved) {
    return (
      <main className="nr nr-done">
        <div className="nr-check">✓</div>
        <h2>¡Reporte guardado!</h2>
        <p className="hint">Ya aparece como marcador en el mapa.</p>
        <button className="btn" onClick={() => navigate("/")}>Ver en el mapa</button>
        <button className="link" onClick={startAnother}>Crear otro reporte</button>
      </main>
    );
  }

  return (
    <main className="nr">
      <header className="nr-head">
        <h1>Nuevo reporte</h1>
        <ol className="steps">
          {STEPS.map((label, i) => (
            <li key={label} className={i + 1 === step ? "on" : i + 1 < step ? "done" : ""}>
              <span>{i + 1}</span>
              {label}
            </li>
          ))}
        </ol>
      </header>

      <div className="nr-body">
        {step === 1 && (
          <section className="nr-card">
            <h2>Tu ubicación</h2>
            {status === "idle" && (
              <p className="hint">Primero obtén tu ubicación para consultar el clima del punto.</p>
            )}
            {status === "locating" && <p className="hint">Obteniendo tu ubicación…</p>}
            {status === "fetching" && <p className="hint">Consultando clima y elevación…</p>}
            {status === "error" && <p className="msg msg-error">{error.message}</p>}

            {locationReady && (
              <>
                <div className="stats">
                  <div className="stat">
                    <b>{point.temperatura_c.toFixed(1)} °C</b>
                    <span>Temperatura</span>
                  </div>
                  <div className="stat">
                    <b>{point.humedad_pct} %</b>
                    <span>Humedad</span>
                  </div>
                  <div className="stat">
                    <b>{Math.round(point.elevation)} m</b>
                    <span>Elevación</span>
                  </div>
                </div>
                <p className="coords">
                  {point.lat.toFixed(5)}, {point.lon.toFixed(5)}
                </p>
              </>
            )}

            <div className="nr-row">
              {status === "error" && (
                <button className="btn" onClick={retry}>Reintentar</button>
              )}
              <button className="btn btn-amber" onClick={locate} disabled={locationBusy}>
                {locationReady ? "Actualizar ubicación" : "Ubicarme"}
              </button>
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="nr-card">
            <h2>Movimiento</h2>
            <p className="hint">Toca el botón y mueve el teléfono durante 3 segundos.</p>

            <div className="stats">
              {["x", "y", "z"].map((axis) => (
                <div key={axis} className="stat">
                  <b>{shown ? shown[axis].toFixed(2) : "—"}</b>
                  <span>{axis.toUpperCase()}</span>
                </div>
              ))}
            </div>

            {accel.status === "listening" && (
              <div className="bar"><i /></div>
            )}
            {accel.status === "done" && <p className="msg msg-info">Muestra guardada ✓</p>}
            {accel.status === "error" && <p className="msg msg-error">{accel.error}</p>}

            <button
              className="btn btn-amber"
              onClick={accel.capture}
              disabled={accel.status === "listening"}
            >
              {accel.status === "listening"
                ? "Midiendo…"
                : accel.status === "done"
                  ? "Repetir captura"
                  : accel.status === "error"
                    ? "Reintentar"
                    : "Capturar movimiento"}
            </button>
          </section>
        )}

        {step === 3 && (
          <section className="nr-card">
            <h2>Describe el hallazgo</h2>
            <div className="chips">
              {CATEGORIAS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`chip ${categoria === c ? "chip-on" : ""}`}
                  onClick={() => setCategoria(c)}
                >
                  {c}
                </button>
              ))}
            </div>

            <label className="nr-field">
              Descripción
              <textarea
                rows={4}
                maxLength={280}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Ej: árbol caído bloquea el sendero"
              />
              <small>{descripcion.length}/280</small>
            </label>

            {saveError && <p className="msg msg-error">{saveError}</p>}
          </section>
        )}
      </div>

      <footer className="nr-footer">
        {step > 1 ? (
          <button className="btn btn-ghost" onClick={() => setStep(step - 1)} disabled={saving}>
            Atrás
          </button>
        ) : (
          <button className="btn btn-ghost" onClick={() => navigate("/")}>
            Cancelar
          </button>
        )}

        {step < 3 ? (
          <button
            className="btn"
            onClick={() => setStep(step + 1)}
            disabled={step === 1 ? !locationReady : !accel.sample}
          >
            Siguiente
          </button>
        ) : (
          <button className="btn" onClick={handleSave} disabled={!canSave}>
            {saving ? "Guardando…" : saveError ? "Reintentar guardado" : "Guardar reporte"}
          </button>
        )}
      </footer>
    </main>
  );
}