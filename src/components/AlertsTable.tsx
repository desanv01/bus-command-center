"use client";

import React from "react";
import { fmtTime } from "@/lib/utils";

export type AlertEvent = {
  id: string;
  type: string;
  vehicleId: string;
  severity: "LOW" | "MED" | "HIGH";
  message: string;
  ts: number;
  ack?: boolean;
};

export default function AlertsTable({
  alerts,
  onAcknowledge
}: {
  alerts: AlertEvent[];
  onAcknowledge: (id: string) => void;
}) {
  return (
    <div style={{ borderRadius: 16, border: "1px solid rgba(255,255,255,0.08)", overflow: "hidden" }}>
      <div style={{ padding: 12, background: "rgba(255,255,255,0.04)", fontWeight: 800 }}>
        Alerts
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", fontSize: 12, opacity: 0.85 }}>
            <th style={{ padding: 12 }}>Time</th>
            <th style={{ padding: 12 }}>Vehicle</th>
            <th style={{ padding: 12 }}>Severity</th>
            <th style={{ padding: 12 }}>Type</th>
            <th style={{ padding: 12 }}>Message</th>
            <th style={{ padding: 12 }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {alerts.map((a) => (
            <tr key={a.id} style={{ borderTop: "1px solid rgba(255,255,255,0.06)", opacity: a.ack ? 0.55 : 1 }}>
              <td style={{ padding: 12 }}>{fmtTime(a.ts)}</td>
              <td style={{ padding: 12, fontWeight: 800 }}>{a.vehicleId}</td>
              <td style={{ padding: 12 }}>{a.severity}</td>
              <td style={{ padding: 12 }}>{a.type}</td>
              <td style={{ padding: 12 }}>{a.message}</td>
              <td style={{ padding: 12 }}>
                <button
                  disabled={!!a.ack}
                  onClick={() => onAcknowledge(a.id)}
                  style={{
                    padding: "8px 10px",
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    color: "#e7eefc",
                    cursor: a.ack ? "not-allowed" : "pointer"
                  }}
                >
                  {a.ack ? "Acknowledged" : "Acknowledge"}
                </button>
              </td>
            </tr>
          ))}
          {!alerts.length && (
            <tr>
              <td style={{ padding: 12 }} colSpan={6}>
                No alerts found. (When you upgrade GPS_tracking.py, write alerts to RTDB path <code>Alerts/</code>)
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
