"use client";

import React, { useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import Protected from "@/components/Protected";
import HistoryPlayback from "@/components/HistoryPlayback";
import { fetchVehicleTrackCsv } from "@/lib/sheets";
import type { TrackPoint } from "@/lib/sheets";

type VehicleId = "Vehicle1" | "Vehicle2" | "Vehicle3" | "Vehicle4" | "Vehicle5";

function getCsvUrl(vehicle: VehicleId): string {
  const raw =
    vehicle === "Vehicle1"
      ? process.env.NEXT_PUBLIC_SHEET_VEHICLE1_CSV
      : vehicle === "Vehicle2"
      ? process.env.NEXT_PUBLIC_SHEET_VEHICLE2_CSV
      : vehicle === "Vehicle3"
      ? process.env.NEXT_PUBLIC_SHEET_VEHICLE3_CSV
      : vehicle === "Vehicle4"
      ? process.env.NEXT_PUBLIC_SHEET_VEHICLE4_CSV
      : process.env.NEXT_PUBLIC_SHEET_VEHICLE5_CSV;

  return (raw || "").trim();
}

export default function HistoryPage() {
  const [vehicle, setVehicle] = useState<VehicleId>("Vehicle1");
  const [points, setPoints] = useState<TrackPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const speedLimitKmh = useMemo(() => {
    const n = Number(process.env.NEXT_PUBLIC_SPEED_LIMIT_KMH || 80);
    return Number.isFinite(n) ? n : 80;
  }, []);

  const csvUrl = useMemo(() => getCsvUrl(vehicle), [vehicle]);

  async function load() {
    setError("");
    setPoints([]);

    if (!csvUrl) {
      setError(
        `CSV URL not set for ${vehicle}. Add NEXT_PUBLIC_SHEET_${vehicle.toUpperCase()}_CSV in .env.local then restart npm run dev.`
      );
      return;
    }

    setLoading(true);
    try {
      const data = await fetchVehicleTrackCsv(csvUrl);

      if (!data.length) {
        setError(
          "CSV loaded, but no valid points found. Your sheet must have headers like: time/lat/lng/speed (or similar)."
        );
      }

      setPoints(data);
    } catch (e: any) {
      setError(e?.message || "Failed to load history CSV");
    } finally {
      setLoading(false);
    }
  }

  function exportCsvUrl() {
    if (!csvUrl) {
      alert("CSV URL not set for this vehicle.");
      return;
    }
    window.open(csvUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <Protected>
      <AppShell>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ fontSize: 18, fontWeight: 800 }}>Vehicle History</div>

          <select
            value={vehicle}
            onChange={(e) => setVehicle(e.target.value as VehicleId)}
            style={{
              padding: "10px 12px",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.06)",
              color: "white"
            }}
          >
            {(["Vehicle1", "Vehicle2", "Vehicle3", "Vehicle4", "Vehicle5"] as VehicleId[]).map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>

          <button
            onClick={load}
            disabled={loading}
            style={{
              padding: "10px 14px",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.06)",
              color: "white",
              cursor: "pointer"
            }}
          >
            {loading ? "Loading..." : "Load History"}
          </button>

          <button
            onClick={exportCsvUrl}
            style={{
              padding: "10px 14px",
              borderRadius: 12,
              border: "1px solid rgba(90, 200, 120, 0.45)",
              background: "rgba(90, 200, 120, 0.18)",
              color: "white",
              cursor: "pointer"
            }}
          >
            Export / Open CSV
          </button>
        </div>

        <div style={{ marginTop: 10, fontSize: 12, opacity: 0.85 }}>
          Debug: CSV for <b>{vehicle}</b> is{" "}
          <span style={{ color: csvUrl ? "#5ac878" : "#ff6b6b" }}>
            {csvUrl ? "SET ✅" : "NOT SET ❌"}
          </span>
        </div>

        {error && <div style={{ marginTop: 12, color: "#ff6b6b", fontSize: 13 }}>{error}</div>}

        <div style={{ marginTop: 12 }}>
          {points.length > 0 ? (
            <HistoryPlayback points={points} speedLimitKmh={speedLimitKmh} />
          ) : (
            <div style={{ opacity: 0.7, fontSize: 13 }}>Load history to view playback.</div>
          )}
        </div>
      </AppShell>
    </Protected>
  );
}
