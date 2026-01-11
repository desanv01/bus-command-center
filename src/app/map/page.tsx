"use client";

import React from "react";
import Protected from "@/components/Protected";
import AppShell from "@/components/AppShell";
import LeafletMap from "@/components/LeafletMap";

export default function MapPage() {
  return (
    <Protected>
      <AppShell>
        <div style={{ fontWeight: 800, marginBottom: 10 }}>Live Map</div>
        <div style={{ opacity: 0.8, marginBottom: 14 }}>
          Real-time bus locations from Firebase RTDB path <code>Live/</code>.
        </div>
        <LeafletMap />
      </AppShell>
    </Protected>
  );
}
