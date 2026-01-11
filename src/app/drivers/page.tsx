"use client";

import React, { useMemo, useState } from "react";
import Protected from "@/components/Protected";
import AppShell from "@/components/AppShell";
import { VEHICLES, VehicleId } from "@/lib/rtdb";
import { fetchVehicleTrackCsv } from "@/lib/sheets";
import { computeTripStats } from "@/lib/scoring";
import DriverScoreChart from "@/components/DriverScoreChart";

function csvEnvKey(vehicle: VehicleId) {
  return `NEXT_PUBLIC_SHEET_${vehicle.toUpperCase()}_CSV`;
}

export default function DriversPage() {
  const speedLimit = Number(process.env.NEXT_PUBLIC_SPEED_LIMIT_KMH || 80);
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<{ vehicle: VehicleId; overspeedKm: number; overspeedCount: number }[]>([]);
  const [err, setErr] = useState("");

  const sampleTrend = useMemo(
    () => [
      { name: "Day 1", value: 1.2 },
      { name: "Day 2", value: 0.6 },
      { name: "Day 3", value: 2.1 },
      { name: "Day 4", value: 1.4 },
      { name: "Day 5", value: 0.9 }
    ],
    []
  );

  return (
    <Protected>
      <AppShell>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ fontWeight: 900 }}>Driver Score</div>

          <button
            onClick={async () => {
              setBusy(true);
              setErr("");
              try {
                const out: any[] = [];
                for (const v of VEHICLES) {
                  const key = csvEnvKey(v);
                  const url = (process.env as any)[key];
                  if (!url) continue;
                  const pts = await fetchVehicleTrackCsv(url);
                  const s = computeTripStats(pts, speedLimit);
                  out.push({ vehicle: v, overspeedKm: s.overspeedKm, overspeedCount: s.overspeedCount });
                }
                out.sort((a, b) => a.overspeedKm - b.overspeedKm);
                setRows(out);
              } catch (e: any) {
                setErr(e.message || "Failed to compute scores");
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
            {busy ? "Computing..." : "Compute Ranking"}
          </button>
        </div>

        {err && <div style={{ marginTop: 10, color: "#ffb3b3" }}>{err}</div>}

        <div style={{ height: 14 }} />

        <div style={{ display: "grid", gap: 14, gridTemplateColumns: "1fr 1fr" }}>
          <div style={{ borderRadius: 16, border: "1px solid rgba(255,255,255,0.08)", overflow: "hidden" }}>
            <div style={{ padding: 12, background: "rgba(255,255,255,0.04)", fontWeight: 800 }}>
              Ranking (lowest overspeed distance = best)
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left", fontSize: 12, opacity: 0.85 }}>
                  <th style={{ padding: 12 }}>Rank</th>
                  <th style={{ padding: 12 }}>Vehicle</th>
                  <th style={{ padding: 12 }}>Overspeed (km)</th>
                  <th style={{ padding: 12 }}>Incidents</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.vehicle} style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                    <td style={{ padding: 12 }}>{i + 1}</td>
                    <td style={{ padding: 12, fontWeight: 800 }}>{r.vehicle}</td>
                    <td style={{ padding: 12 }}>{r.overspeedKm.toFixed(2)}</td>
                    <td style={{ padding: 12 }}>{r.overspeedCount}</td>
                  </tr>
                ))}
                {!rows.length && (
                  <tr>
                    <td style={{ padding: 12 }} colSpan={4}>
                      Click <b>Compute Ranking</b> (needs your CSV env links).
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <DriverScoreChart data={sampleTrend} />
        </div>
      </AppShell>
    </Protected>
  );
}
