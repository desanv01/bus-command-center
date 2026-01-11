"use client";

import React from "react";
import type { VehicleInfo } from "@/lib/rtdb";
import { fmtTime } from "@/lib/utils";

export default function VehicleTable({
  vehicles,
  now,
  offlineAfterMs = 5 * 60 * 1000
}: {
  vehicles: Record<string, VehicleInfo>;
  now: number;
  offlineAfterMs?: number;
}) {
  const keys = Object.keys(vehicles);

  return (
    <div
      style={{
        borderRadius: 16,
        border: "1px solid rgba(255,255,255,0.08)",
        overflow: "hidden"
      }}
    >
      <div style={{ padding: 12, background: "rgba(255,255,255,0.04)", fontWeight: 700 }}>
        Fleet Status
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", fontSize: 12, opacity: 0.85 }}>
              <th style={{ padding: 12 }}>Vehicle</th>
              <th style={{ padding: 12 }}>Plate</th>
              <th style={{ padding: 12 }}>Driver</th>
              <th style={{ padding: 12 }}>Trip</th>
              <th style={{ padding: 12 }}>Status</th>
              <th style={{ padding: 12 }}>Last GPS</th>
              <th style={{ padding: 12 }}>Connectivity</th>
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => {
              const v = vehicles[k] || {};
              const lastSeen = v.lastSeen || 0;
              const offline = lastSeen ? now - lastSeen > offlineAfterMs : true;

              return (
                <tr key={k} style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                  <td style={{ padding: 12, fontWeight: 700 }}>{k}</td>
                  <td style={{ padding: 12 }}>{v.CarPlate || "—"}</td>
                  <td style={{ padding: 12 }}>{v.Name || "—"}</td>
                  <td style={{ padding: 12 }}>{v.Trip || "—"}</td>
                  <td style={{ padding: 12 }}>{v.Status || "—"}</td>
                  <td style={{ padding: 12 }}>{fmtTime(lastSeen)}</td>
                  <td style={{ padding: 12 }}>
                    <span
                      style={{
                        padding: "3px 8px",
                        borderRadius: 999,
                        border: "1px solid rgba(255,255,255,0.10)",
                        background: offline ? "rgba(255,73,73,0.14)" : "rgba(102,255,171,0.12)"
                      }}
                    >
                      {offline ? "OFFLINE" : "ONLINE"}
                    </span>
                  </td>
                </tr>
              );
            })}
            {keys.length === 0 && (
              <tr>
                <td style={{ padding: 12 }} colSpan={7}>
                  No vehicles found in RTDB path <code>Vehicles/</code>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
