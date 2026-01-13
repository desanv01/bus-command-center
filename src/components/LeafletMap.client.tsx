"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

// ✅ Use whichever exists in your rtdb.ts
// If you applied Fix A (alias), you can import subscribeLiveGps instead.
// If not, keep subscribeLiveGpsSources.
import { subscribeLiveGpsSources } from "@/lib/rtdb";

import L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Fix missing default marker icons (common in Next/webpack)
L.Icon.Default.mergeOptions({
  iconRetinaUrl: (markerIcon2x as any).src ?? markerIcon2x,
  iconUrl: (markerIcon as any).src ?? markerIcon,
  shadowUrl: (markerShadow as any).src ?? markerShadow
});

type Live = {
  lat?: number;
  lng?: number;
  speedKmh?: number;
  timestamp?: number;
  mode?: string;
  // optional extra fields if your B1 mapping includes them:
  source?: string;
};

function AutoFollow({
  followKey,
  markers
}: {
  followKey: string | null;
  markers: { key: string; lat: number; lng: number }[];
}) {
  const map = useMap();
  const last = useRef<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (!followKey) return;

    const m = markers.find((x) => x.key === followKey);
    if (!m) return;

    // Avoid spamming setView if same coords
    if (last.current && last.current.lat === m.lat && last.current.lng === m.lng) return;

    last.current = { lat: m.lat, lng: m.lng };

    // Smooth follow; does not change zoom
    map.panTo([m.lat, m.lng], { animate: true });
  }, [followKey, markers, map]);

  return null;
}

export default function LeafletMapClient() {
  const [live, setLive] = useState<Record<string, Live>>({});
  const [followEnabled, setFollowEnabled] = useState(true);
  const [followKey, setFollowKey] = useState<string | null>(null);

  const speedLimit = Number(process.env.NEXT_PUBLIC_SPEED_LIMIT_KMH || 80);

  // ---- Subscribe to your RTDB live feed (B1 mapping) ----
  useEffect(() => {
    const unsub = subscribeLiveGpsSources(setLive);
    return () => unsub();
  }, []);

  const markers = useMemo(() => {
    return Object.entries(live)
      .map(([key, v]) => ({ key, ...v }))
      .filter((x) => typeof x.lat === "number" && typeof x.lng === "number")
      .map((x) => ({
        key: x.key,
        lat: x.lat as number,
        lng: x.lng as number,
        speedKmh: Number(x.speedKmh ?? 0),
        mode: x.mode ?? "-",
        source: x.source ?? x.key
      }));
  }, [live]);

  // Default follow target = first available marker
  useEffect(() => {
    if (!followKey && markers.length > 0) {
      setFollowKey(markers[0].key);
    }
  }, [markers, followKey]);

  const center: [number, number] = markers[0]
    ? [markers[0].lat, markers[0].lng]
    : [2.999, 101.4];

  return (
    <div style={{ display: "grid", gap: 10 }}>
      {/* Controls */}
      <div
        style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          alignItems: "center",
          padding: "10px 12px",
          borderRadius: 14,
          border: "1px solid rgba(255,255,255,0.10)",
          background: "rgba(255,255,255,0.04)"
        }}
      >
        <label style={{ display: "flex", gap: 8, alignItems: "center", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={followEnabled}
            onChange={(e) => setFollowEnabled(e.target.checked)}
          />
          <span style={{ fontSize: 13, opacity: 0.9 }}>Auto-follow</span>
        </label>

        <div style={{ fontSize: 13, opacity: 0.9 }}>Follow vehicle:</div>
        <select
          value={followKey ?? ""}
          onChange={(e) => setFollowKey(e.target.value)}
          style={{
            padding: "8px 10px",
            borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.12)",
            background: "rgba(255,255,255,0.06)",
            color: "white"
          }}
        >
          {markers.length === 0 ? (
            <option value="">No vehicles</option>
          ) : (
            markers.map((m) => (
              <option key={m.key} value={m.key}>
                {m.key}
              </option>
            ))
          )}
        </select>

        <div style={{ fontSize: 12, opacity: 0.75 }}>
          Markers: <b>{markers.length}</b>
        </div>
      </div>

      {/* Map */}
      <div
        style={{
          height: "70vh",
          borderRadius: 16,
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,0.08)"
        }}
      >
        <MapContainer center={center} zoom={16} style={{ height: "100%", width: "100%" }}>
          <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          {followEnabled && followKey ? (
            <AutoFollow followKey={followKey} markers={markers.map(({ key, lat, lng }) => ({ key, lat, lng }))} />
          ) : null}

          {markers.map((m) => {
            const overspeed = m.speedKmh > speedLimit;
            return (
              <Marker key={m.key} position={[m.lat, m.lng]}>
                <Popup>
                  <div style={{ color: "#111" }}>
                    <div style={{ fontWeight: 800 }}>{m.key}</div>
                    <div style={{ opacity: 0.8 }}>Source: {m.source}</div>
                    <div>Lat: {m.lat}</div>
                    <div>Lng: {m.lng}</div>
                    <div>Speed: {m.speedKmh.toFixed(1)} km/h</div>
                    <div>Mode: {m.mode}</div>
                    <div style={{ fontWeight: 700, color: overspeed ? "#b10000" : "#0b6b2b" }}>
                      {overspeed ? `OVERSPEED (>${speedLimit})` : "OK"}
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
