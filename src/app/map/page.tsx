"use client";

import dynamic from "next/dynamic";
import AppShell from "@/components/AppShell";
import Protected from "@/components/Protected";

// IMPORTANT: Leaflet must NEVER render on the server
const LeafletMap = dynamic(() => import("@/components/LeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="card">
      <div style={{ fontWeight: 700 }}>Loading map…</div>
      <div style={{ marginTop: 6, opacity: 0.8, fontSize: 12 }}>
        Initializing Leaflet
      </div>
    </div>
  ),
});

export default function MapPage() {
  return (
    <Protected>
      <AppShell title="Live Map">
        <LeafletMap />
      </AppShell>
    </Protected>
  );
}
