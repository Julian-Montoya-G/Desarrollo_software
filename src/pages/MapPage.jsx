import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import useAuth from "../hooks/useAuth";
import usePoint from "../hooks/usePoint";
import useReportes from "../hooks/useReportes";
import "./MapPage.css";
import { useNavigate } from "react-router-dom";

const CAMPUS = [3.3517, -76.5227]; // centro inicial aproximado; ajústalo a tu campus
const pinIcon = L.divIcon({
  className: "pin",
  html: "<span></span>",
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -26],
});

const meIcon = L.divIcon({
  className: "me",
  html: "<span></span>",
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function popupHtml(r) {
  const fecha = new Date(r.created_at).toLocaleString("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  return `<div class="pop">
    <strong>${esc(r.categoria)}</strong>
    <p>${esc(r.descripcion)}</p>
    <small>${esc(fecha)}</small>
    <b>${Number(r.temperatura_c).toFixed(1)} °C</b>
  </div>`;
}

export default function MapPage() {
  const { signOut } = useAuth();
  const { point, status, error, locate, retry } = usePoint();
  const { reportes, error: reportesError, reload } = useReportes();

  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const reportsLayerRef = useRef(null);
  const meMarkerRef = useRef(null);

  const pointId = point?.id;
  const busy = status === "locating" || status === "fetching";
    const navigate = useNavigate();

    
  useEffect(() => {
    const map = L.map(containerRef.current, {
      zoomControl: false,
      attributionControl: false,
    }).setView(CAMPUS, 16);

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);
    L.control
      .attribution({ position: "topleft", prefix: false })
      .addAttribution("© OpenStreetMap")
      .addTo(map);

    reportsLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      reportsLayerRef.current = null;
      meMarkerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const layer = reportsLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    reportes.forEach((r) => {
      L.marker([r.latitud, r.longitud], { icon: pinIcon })
        .bindPopup(popupHtml(r))
        .addTo(layer);
    });
  }, [reportes]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !point) return;
    const latlng = [point.lat, point.lon];
    if (meMarkerRef.current) {
      meMarkerRef.current.setLatLng(latlng);
    } else {
      meMarkerRef.current = L.marker(latlng, { icon: meIcon, zIndexOffset: 1000 }).addTo(map);
    }
    map.flyTo(latlng, 17);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pointId]);

  return (
    <div className="mapPage">
      <div ref={containerRef} className="map" />

      <header className="topbar">
        <span>📍 Campus Alerta</span>
        <button className="link" onClick={signOut}>Salir</button>
      </header>

      {reportesError && (
        <div className="toast">
          <span>{reportesError}</span>
          <button className="link" onClick={reload}>Reintentar</button>
        </div>
      )}

      <section className="sheet">
        {status === "idle" && (
          <p className="hint">Toca Ubicarme para ver el clima y la elevación de tu punto.</p>
        )}
        {status === "locating" && <p className="hint">Obteniendo tu ubicación…</p>}
        {status === "fetching" && <p className="hint">Consultando clima y elevación…</p>}
        {status === "error" && <p className="msg msg-error">{error.message}</p>}

        {status === "ready" && (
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

        <div className="actions">
          {status === "error" && (
            <button className="btn" onClick={retry}>Reintentar</button>
          )}
          <button className="btn btn-amber" onClick={locate} disabled={busy}>
            Ubicarme
          </button><button className="btn" onClick={() => navigate("/nuevo")}>
            Nuevo reporte
            </button>

        </div>
      </section>
    </div>
  );
}