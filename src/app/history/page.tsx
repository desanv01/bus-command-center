"use client";

import React, { useMemo, useState } from "react";
import Protected from "@/components/Protected";
import AppShell from "@/components/AppShell";
import { VEHICLES, VehicleId } from "@/lib/rtdb";
import { fetchVehicleTrackCsv } from "@/lib/sheets";
import { computeTripStats } from "@/lib/scoring";
import HistoryPlayback from "@/components/HistoryPlayback";

function csvEnvKey(vehicle: VehicleId) {
  return `NEXT_PUBLIC_SHEET_${vehicle.toUpperCase()}_CSV`;
}

export default function HistoryPage() {
  const speedLimit = Number(process.env.NEXT_PUBLIC_SPEED_LIMIT_KMH || 80);

  const [vehicle, setVehicle] = useState<VehicleId>("Vehicle1");
  const [points, setPoints] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const csvUrl = useMemo(() => {
    const key = csvEnvKey(vehicle);
    return (process.env as any)[key] || "";
  }, [vehicle]);

  const stats = useMemo(() => {
    if (!points.length) return null;
    return computeTripStats(points as any, speedLimit);
  }, [points, speedLimit]);

  return (
    <Protected>
      <AppShell>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ fontWeight: 900 }}>Vehicle History</div>

          <select value={vehicle} onChange={(e) => setVehicle(e.target.value as VehicleId)} style={{ padding: 10, borderRadius: 12 }}>
            {VEHICLES.map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>

          <button
            onClick={async () => {
              setErr("");
              setBusy(true);
              try {
                if (!csvUrl) throw new Error("CSV URL not set in env for this vehicle");
                const pts = await fetchVehicleTrackCsv(csvUrl);
                setPoints(pts);
              } catch (e: any) {
                setErr(e.message || "Failed to load history");
              } finally {
                setBusy(false);
              }
            }}
            style={{
              padding: "10px 12px",
              borderRadius: 12,
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "#e7eefc",
              cursor: "pointer"
            }}
          >
            {busy ? "Loading..." : "Load History"}
          </button>

          <button
            onClick={() => window.print()}
            style={{
              padding: "10px 12px",
              borderRadius: 12,
              background: "rgba(102,255,171,0.12)",
              border: "1px solid rgba(102,255,171,0.25)",
              color: "#d7ffe9",
              cursor: "pointer"
            }}
          >
            Export / Print Report
          </button>
        </div>

        {err && <div style={{ marginTop: 10, color: "#ffb3b3" }}>{err}</div>}

        {stats && (
          <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(4, minmax(0,1fr))", marginTop: 14 }}>
            <div style={{ padding: 12, borderRadius: 16, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)" }}>
              <div style={{ fontSize: 12, opacity: 0.8 }}>Total Distance</div>
              <div style={{ fontSize: 20, fontWeight: 900 }}>{stats.totalKm.toFixed(2)} km</div>
            </div>
            <div style={{ padding: 12, borderRadius: 16, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)" }}>
              <div style={{ fontSize: 12, opacity: 0.8 }}>Overspeed Distance</div>
              <div style={{ fontSize: 20, fontWeight: 900 }}>{stats.overspeedKm.toFixed(2)} km</div>
            </div>
            <div style={{ padding: 12, borderRadius: 16, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)" }}>
              <div style={{ fontSize: 12, opacity: 0.8 }}>Overspeed Incidents</div>
              <div style={{ fontSize: 20, fontWeight: 900 }}>{stats.overspeedCount}</div>
            </div>
            <div style={{ padding: 12, borderRadius: 16, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)" }}>
              <div style={{ fontSize: 12, opacity: 0.8 }}>Speed Limit</div>
              <div style={{ fontSize: 20, fontWeight: 900 }}>{speedLimit} km/h</div>
            </div>
          </div>
        )}

        <div style={{ height: 14 }} />

        {!!points.length && <HistoryPlayback points={points as any} speedLimitKmh={speedLimit} />}
      </AppShell>
    </Protected>
  );
}
