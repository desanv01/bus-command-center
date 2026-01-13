"use client";

import React, { useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { TrackPoint } from "@/lib/sheets";

import L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const asUrl = (x: any) => (typeof x === "string" ? x : x?.src);

delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: asUrl(markerIcon2x),
  iconUrl: asUrl(markerIcon),
  shadowUrl: asUrl(markerShadow),
});


export default function HistoryPlaybackClient({
  points,
  speedLimitKmh
}: {
  points: TrackPoint[];
  speedLimitKmh: number;
}) {
  const [idx, setIdx] = useState(0);

  const usable = useMemo(
    () => points.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng)),
    [points]
  );

  const center: [number, number] = usable[0] ? [usable[0].lat, usable[0].lng] : [2.999, 101.4];

  const segments = useMemo(() => {
    const segs: { pts: [number, number][]; overspeed: boolean }[] = [];
    for (let i = 1; i < usable.length; i++) {
      const a = usable[i - 1];
      const b = usable[i];
      const over = (a.speedKmh + b.speedKmh) / 2 > speedLimitKmh;
      segs.push({ pts: [[a.lat, a.lng], [b.lat, b.lng]], overspeed: over });
    }
    return segs;
  }, [usable, speedLimitKmh]);

  const marker = usable[idx] || usable[0];

  // IMPORTANT: new DOM node for Leaflet on reloads
  const mapHostKey = useMemo(() => `hist-${usable.length}-${center[0]}-${center[1]}`, [usable.length, center]);

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div
        key={mapHostKey}
        style={{
          height: "60vh",
          borderRadius: 16,
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,0.08)"
        }}
      >
        <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }}>
          <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          {segments.map((s, i) => (
            <Polyline
              key={i}
              positions={s.pts}
              pathOptions={{
                color: s.overspeed ? "#ff4c4c" : "#4aa3ff",
                weight: 5,
                opacity: 0.9
              }}
            />
          ))}

          {marker && <Marker position={[marker.lat, marker.lng]} />}
        </MapContainer>
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        <div style={{ fontSize: 12, opacity: 0.85 }}>
          Playback point: {usable.length ? idx + 1 : 0} / {usable.length}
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