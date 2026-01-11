"use client";

import React, { useState } from "react";
import { useAuth } from "@/lib/auth";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  return (
    <div style={{ maxWidth: 420, margin: "70px auto", padding: 18 }}>
      <h1 style={{ margin: 0 }}>Sign in</h1>
      <p style={{ opacity: 0.8 }}>Command Center access only.</p>

      <div style={{ display: "grid", gap: 10 }}>
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ padding: 12, borderRadius: 12, border: "1px solid rgba(255,255,255,0.12)" }}
        />
        <input
          placeholder="Password"
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          style={{ padding: 12, borderRadius: 12, border: "1px solid rgba(255,255,255,0.12)" }}
        />

        {err && <div style={{ color: "#ffb3b3" }}>{err}</div>}

        <button
          onClick={async () => {
            setErr("");
            try {
              await login(email, pw);
              window.location.href = "/dashboard";
            } catch (e: any) {
              setErr(e.message || "Login failed");
            }
          }}
          style={{
            padding: 12,
            borderRadius: 12,
            background: "rgba(102, 171, 255, 0.18)",
            border: "1px solid rgba(102, 171, 255, 0.35)",
            color: "#dbeaff",
            cursor: "pointer"
          }}
        >
          Sign in
        </button>

        <a href="/signup" style={{ opacity: 0.85 }}>
          No account? Create one
        </a>
      </div>
    </div>
  );
}
