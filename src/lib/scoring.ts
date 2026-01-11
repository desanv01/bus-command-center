import { haversineKm } from "./utils";
import type { TrackPoint } from "./sheets";

export function computeTripStats(points: TrackPoint[], speedLimitKmh: number) {
  let totalKm = 0;
  let overspeedKm = 0;
  let overspeedCount = 0;

  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const d = haversineKm({ lat: a.lat, lng: a.lng }, { lat: b.lat, lng: b.lng });
    totalKm += d;
    const midSpeed = (a.speedKmh + b.speedKmh) / 2;

    if (midSpeed > speedLimitKmh) {
      overspeedKm += d;
      overspeedCount++;
    }
  }

  const start = points[0]?.ts;
  const end = points.at(-1)?.ts;

  return {
    totalKm,
    overspeedKm,
    overspeedCount,
    start,
    end
  };
}
