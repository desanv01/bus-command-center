"use client";

import React from "react";
import { useAuth } from "@/lib/auth";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/map", label: "Live Map" },
  { href: "/vehicles", label: "Vehicle Info" },
  { href: "/history", label: "Vehicle History" },
  { href: "/drivers", label: "Driver Score" },
  { href: "/alerts", label: "Alerts" },
];

export default function AppShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}) {
  const { logout, user } = useAuth();
  const pathname = usePathname();

  const headerTitle = title ?? "Control Center";
  const headerSubtitle = subtitle ?? "Fleet Operations Dashboard";

  return (
    <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", minHeight: "100vh" }}>
      <aside style={{ padding: 16, borderRight: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ fontWeight: 800, letterSpacing: 0.5, marginBottom: 14 }}>
          Bus Command Center
        </div>

        <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 18 }}>
          Signed in: {user?.email}
        </div>

        <nav style={{ display: "grid", gap: 10 }}>
          {nav.map((n) => (
            <a
              key={n.href}
              href={n.href}
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                background: pathname === n.href ? "rgba(255,255,255,0.10)" : "transparent",
                border: "1px solid rgba(255,255,255,0.08)",
                textDecoration: "none",
                color: "inherit",
              }}
            >
              {n.label}
            </a>
          ))}
        </nav>

        <button
          onClick={logout}
          style={{
            marginTop: 16,
            width: "100%",
            padding: "10px 12px",
            borderRadius: 12,
            background: "rgba(255, 73, 73, 0.15)",
            border: "1px solid rgba(255, 73, 73, 0.35)",
            color: "#ffd1d1",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </aside>

      <main style={{ padding: 18 }}>
        <div
          style={{
            padding: 14,
            borderRadius: 16,
            border: "1px solid rgba(255,255,255,0.08)",
            background: "rgba(255,255,255,0.04)",
            marginBottom: 16,
          }}
        >
          <div style={{ fontSize: 12, opacity: 0.8 }}>{headerSubtitle}</div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{headerTitle}</div>
        </div>

        {children}
      </main>
    </div>
  );
}
