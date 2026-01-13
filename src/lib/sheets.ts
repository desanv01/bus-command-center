export type TrackPoint = {
  ts: number;
  lat: number;
  lng: number;
  speedKmh: number;
};

function parseCsv(csv: string): string[][] {
  return csv
    .trim()
    .split(/\r?\n/)
    .map((line) => line.split(",").map((c) => c.trim()));
}

function parseDate(ddmmyy: string) {
  if (!ddmmyy || ddmmyy.length !== 6) return "";
  const dd = ddmmyy.slice(0, 2);
  const mm = ddmmyy.slice(2, 4);
  const yy = ddmmyy.slice(4, 6);
  const yyyy = Number(yy) >= 70 ? `19${yy}` : `20${yy}`;
  return `${yyyy}-${mm}-${dd}`;
}

function parseTime(hhmmss: string) {
  const t = (hhmmss || "").split(".")[0].padStart(6, "0");
  if (t.length !== 6) return "";
  return `${t.slice(0, 2)}:${t.slice(2, 4)}:${t.slice(4, 6)}`;
}

export async function fetchVehicleTrackCsv(url: string): Promise<TrackPoint[]> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch CSV");

  const csv = await res.text();
  const rows = parseCsv(csv);

  const points: TrackPoint[] = [];

  for (const r of rows) {
    const lat = Number(r[0]);
    const lng = Number(r[1]);
    const dateIso = parseDate(r[2]);
    const timeIso = parseTime(r[3]);
    const speedKmh = Number(r[4] ?? 0);

    if (!dateIso || !timeIso) continue;

    const ts = Date.parse(`${dateIso}T${timeIso}`);

    if (Number.isFinite(lat) && Number.isFinite(lng) && ts) {
      points.push({ ts, lat, lng, speedKmh });
    }
  }

  points.sort((a, b) => a.ts - b.ts);
  return points;
}
