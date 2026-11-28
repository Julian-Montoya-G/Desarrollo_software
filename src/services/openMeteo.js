const BASE = "https://api.open-meteo.com/v1";

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open-Meteo respondió ${res.status}`);
  return res.json();
}

export async function getWeather(lat, lon) {
  const data = await getJson(
    `${BASE}/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m`
  );
  const temperatura_c = data?.current?.temperature_2m;
  const humedad_pct = data?.current?.relative_humidity_2m;
  if (typeof temperatura_c !== "number" || typeof humedad_pct !== "number") {
    throw new Error("Respuesta de clima incompleta");
  }
  return { temperatura_c, humedad_pct };
}

export async function getElevation(lat, lon) {
  const data = await getJson(`${BASE}/elevation?latitude=${lat}&longitude=${lon}`);
  const elevation = data?.elevation?.[0];
  if (typeof elevation !== "number") throw new Error("Respuesta de elevación incompleta");
  return elevation;
}