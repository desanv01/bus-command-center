"use client";

import React, { useEffect, useState } from "react";
import Protected from "@/components/Protected";
import AppShell from "@/components/AppShell";
import AlertsTable, { AlertEvent } from "@/components/AlertsTable";
import { db } from "@/lib/firebaseClient";
import { onValue, ref, update } from "firebase/database";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertEvent[]>([]);

  useEffect(() => {
    const r = ref(db, "Alerts");
    return onValue(r, (snap) => {
      const val = snap.val() || {};
      const arr: AlertEvent[] = Object.entries(val).map(([id, a]: any) => ({
        id,
        ...a
      }));
      arr.sort((a, b) => (b.ts || 0) - (a.ts || 0));
      setAlerts(arr);
    });
  }, []);

  return (
    <Protected>
      <AppShell>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ fontWeight: 900 }}>Alerts Center</div>

          <button
            onClick={async () => {
              // test telegram message
              await fetch("/api/telegram", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Test: Bus Command Center Telegram integration is working." })
              });
              alert("Sent test Telegram (if env is set)");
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
            Send Telegram Test
          </button>
        </div>

        <div style={{ height: 14 }} />

        <AlertsTable
          alerts={alerts}
          onAcknowledge={async (id) => {
            await update(ref(db, `Alerts/${id}`), { ack: true });
          }}
        />
      </AppShell>
    </Protected>
  );
}
