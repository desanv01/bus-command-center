"use client";

import React, { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { subscribeLiveGps } from "@/lib/rtdb";

type Live = { lat?: number; lng?: number; speedKmh?: number; timestamp?: number };

export default function LeafletMap() {
  const [live, setLive] = useState<Record<string, Live>>({});
  const speedLimit = Number(process.env.NEXT_PUBLIC_SPEED_LIMIT_KMH || 80);

  useEffect(() => {
    const unsub = subscribeLiveGps(setLive);
    return () => unsub();
  }, []);

  const markers = useMemo(() => {
    return Object.entries(live)
      .map(([key, v]) => ({ key, ...v }))
      .filter((x) => typeof x.lat === "number" && typeof x.lng === "number");
  }, [live]);

  const center = markers[0] ? [markers[0].lat!, markers[0].lng!] : [2.999, 101.4]; // default Selangor-ish

  return (
    <div style={{ height: "70vh", borderRadius: 16, overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)" }}>
      <MapContainer center={center as any} zoom={13} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {markers.map((m) => {
          const overspeed = (m.speedKmh || 0) > speedLimit;
          return (
            <Marker key={m.key} position={[m.lat!, m.lng!] as any}>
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
