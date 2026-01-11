"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { LatLngExpression } from "leaflet";
import type { TrackPoint } from "@/lib/sheets";

// Import react-leaflet components dynamically (client-only).
// This avoids SSR/type oddities during Vercel build and ensures Leaflet runs only in browser.
const MapContainer = dynamic(
  async () => (await import("react-leaflet")).MapContainer,
  { ssr: false }
);
const TileLayer = dynamic(
  async () => (await import("react-leaflet")).TileLayer,
  { ssr: false }
);
const Marker = dynamic(
  async () => (await import("react-leaflet")).Marker,
  { ssr: false }
);
const Polyline = dynamic(
  async () => (await import("react-leaflet")).Polyline,
  { ssr: false }
);

export default function HistoryPlayback({
  points,
  speedLimitKmh,
}: {
  points: TrackPoint[];
  speedLimitKmh: number;
}) {
  const [idx, setIdx] = useState(0);

  const usable = useMemo(
    () => points.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng)),
    [points]
  );

  const center: LatLngExpression = usable[0]
    ? [usable[0].lat, usable[0].lng]
    : [2.999, 101.4];

  // segment coloring: split into normal / overspeed segments
  const segments = useMemo(() => {
    const segs: { pts: LatLngExpression[]; overspeed: boolean }[] = [];
    for (let i = 1; i < usable.length; i++) {
      const a = usable[i - 1];
      const b = usable[i];
      const over = (a.speedKmh + b.speedKmh) / 2 > speedLimitKmh;
      segs.push({ pts: [[a.lat, a.lng], [b.lat, b.lng]], overspeed: over });
    }
    return segs;
  }, [usable, speedLimitKmh]);

  const marker = usable[idx] || usable[0];

  // If there are no points, show a simple message instead of a broken map.
  if (!usable.length) {
    return (
      <div className="card">
        <div style={{ fontWeight: 700 }}>No history points</div>
        <div style={{ marginTop: 8, opacity: 0.8, fontSize: 12 }}>
          Upload or load CSV history first.
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div
        style={{
          height: "60vh",
          borderRadius: 16,
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <MapContainer
          center={center}
          zoom={13}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {segments.map((s, i) => (
            <Polyline
              key={i}
              positions={s.pts}
              pathOptions={{
                // Leaflet requires a color; used for clear overspeed visualization
                color: s.overspeed ? "#ff4c4c" : "#4aa3ff",
                weight: 5,
                opacity: 0.9,
              }}
            />
          ))}

          {marker && <Marker position={[marker.lat, marker.lng]} />}
        </MapContainer>
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        <div style={{ fontSize: 12, opacity: 0.85 }}>
          Playback point: {idx + 1} / {usable.length}
        </div>

        <input
          type="range"
          min={0}
          max={Math.max(usable.length - 1, 0)}
          value={idx}
          onChange={(e) => setIdx(Number(e.target.value))}
        />

        {marker && (
          <div style={{ fontSize: 12, opacity: 0.9 }}>
            Lat: {marker.lat} | Lng: {marker.lng} | Speed: {marker.speedKmh} km/h
          </div>
        )}

        <div style={{ fontSize: 12, opacity: 0.8 }}>
          Legend: <span style={{ color: "#4aa3ff" }}>Blue</span> = normal,{" "}
          <span style={{ color: "#ff4c4c" }}>Red</span> = overspeed
        </div>
      </div>
    </div>
  );
}
