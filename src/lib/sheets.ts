import { z } from "zod";

const Row = z.object({
  timestamp: z.string(),
  lat: z.string(),
  lng: z.string(),
  speed: z.string().optional()
});

export type TrackPoint = {
  ts: number;
  lat: number;
  lng: number;
  speedKmh: number;
};

function parseCsv(csv: string): string[][] {
  return csv
    .trim()
    .split("\n")
    .map((line) => line.split(",").map((c) => c.trim()));
}

export async function fetchVehicleTrackCsv(url: string): Promise<TrackPoint[]> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch CSV");
  const csv = await res.text();

  const rows = parseCsv(csv);
  const header = rows[0].map((h) => h.toLowerCase());

  const idxTs = header.findIndex((h) => h.includes("time"));
  const idxLat = header.findIndex((h) => h.includes("lat"));
  const idxLng = header.findIndex((h) => h.includes("lng") || h.includes("lon"));
  const idxSpd = header.findIndex((h) => h.includes("speed"));

  const points: TrackPoint[] = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const obj = Row.parse({
      timestamp: r[idxTs] ?? "",
      lat: r[idxLat] ?? "",
      lng: r[idxLng] ?? "",
      speed: idxSpd >= 0 ? r[idxSpd] : "0"
    });

    const ts = Date.parse(obj.timestamp) || Number(obj.timestamp) || 0;
    const lat = Number(obj.lat);
    const lng = Number(obj.lng);
    const speedKmh = Number(obj.speed || 0);

    if (Number.isFinite(lat) && Number.isFinite(lng) && ts) {
      points.push({ ts, lat, lng, speedKmh });
    }
  }

  points.sort((a, b) => a.ts - b.ts);
  return points;
}
