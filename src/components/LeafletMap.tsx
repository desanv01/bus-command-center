"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { LatLngExpression } from "leaflet";
import { subscribeLiveGps } from "@/lib/rtdb";

type Live = { lat?: number; lng?: number; speedKmh?: number; timestamp?: number };

// Dynamically import react-leaflet pieces (client-only)
// This prevents "window is not defined" during Next.js build/prerender.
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
const Popup = dynamic(
  async () => (await import("react-leaflet")).Popup,
  { ssr: false }
);

export default function LeafletMap() {
  const [live, setLive] = useState<Record<string, Live>>({});
  const [mounted, setMounted] = useState(false);

  const speedLimit = Number(process.env.NEXT_PUBLIC_SPEED_LIMIT_KMH || 80);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const unsub = subscribeLiveGps(setLive);
    return () => unsub();
  }, []);

  const markers = useMemo(() => {
    return Object.entries(live)
      .map(([key, v]) => ({ key, ...v }))
      .filter((x) => typeof x.lat === "number" && typeof x.lng === "number");
  }, [live]);

  const center: LatLngExpression = markers[0]
    ? [markers[0].lat as number, markers[0].lng as number]
    : [2.999, 101.4]; // default

  // Don’t render map until client mount
  if (!mounted) {
    return (
      <div className="card" style={{ height: "70vh", display: "grid", placeItems: "center" }}>
        Loading map…
      </div>
    );
  }

  return (
    <div
      style={{
        height: "70vh",
        borderRadius: 16,
        overflow: "hidden",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {markers.map((m) => {
          const overspeed = (m.speedKmh || 0) > speedLimit;
          return (
            <Marker key={m.key} position={[m.lat as number, m.lng as number]}>
              <Popup>
                <div style={{ color: "#111" }}>
                  <div style={{ fontWeight: 800 }}>{m.key}</div>
                  <div>Lat: {m.lat}</div>
                  <div>Lng: {m.lng}</div>
                  <div>Speed: {m.speedKmh ?? 0} km/h</div>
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
  );
}
