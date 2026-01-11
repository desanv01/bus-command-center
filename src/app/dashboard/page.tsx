"use client";

import React, { useEffect, useMemo, useState } from "react";
import Protected from "@/components/Protected";
import AppShell from "@/components/AppShell";
import StatCard from "@/components/StatCard";
import VehicleTable from "@/components/VehicleTable";
import { subscribeVehicles, VehicleInfo } from "@/lib/rtdb";

export default function DashboardPage() {
  const [vehicles, setVehicles] = useState<Record<string, VehicleInfo>>({});
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const unsub = subscribeVehicles(setVehicles);
    return () => unsub();
  }, []);

  const stats = useMemo(() => {
    const vals = Object.values(vehicles);
    const active = vals.filter((v) => v.Status === "Active").length;
    const breakdown = vals.filter((v) => v.Status === "Breakdown").length;
    const standby = vals.filter((v) => v.Status === "Standby").length;

    const offlineAfterMs = 5 * 60 * 1000;
    const online = vals.filter((v) => v.lastSeen && now - v.lastSeen <= offlineAfterMs).length;
    const offline = Math.max(vals.length - online, 0);

    return { active, breakdown, standby, online, offline };
  }, [vehicles, now]);

  return (
    <Protected>
      <AppShell>
        <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(5, minmax(0, 1fr))" }}>
          <StatCard title="Active" value={String(stats.active)} />
          <StatCard title="Standby" value={String(stats.standby)} />
          <StatCard title="Breakdown" value={String(stats.breakdown)} />
          <StatCard title="Online" value={String(stats.online)} />
          <StatCard title="Offline" value={String(stats.offline)} hint="Based on lastSeen heartbeat" />
        </div>

        <div style={{ height: 14 }} />

        <VehicleTable vehicles={vehicles} now={now} />
      </AppShell>
    </Protected>
  );
}
