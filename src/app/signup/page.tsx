"use client";

import React, { useState } from "react";
import { useAuth } from "@/lib/auth";

export default function SignupPage() {
  const { signup } = useAuth();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  return (
    <div style={{ maxWidth: 420, margin: "70px auto", padding: 18 }}>
      <h1 style={{ margin: 0 }}>Create account</h1>
      <p style={{ opacity: 0.8 }}>
        For admin/operator accounts only. (In production: approval workflow)
      </p>

      <div style={{ display: "grid", gap: 10 }}>
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ padding: 12, borderRadius: 12, border: "1px solid rgba(255,255,255,0.12)" }}
        />
        <input
          placeholder="Password (min 6 chars)"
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
              await signup(email, pw);
              window.location.href = "/dashboard";
            } catch (e: any) {
              setErr(e.message || "Signup failed");
            }
          }}
          style={{
            padding: 12,
            borderRadius: 12,
            background: "rgba(102, 255, 171, 0.14)",
            border: "1px solid rgba(102, 255, 171, 0.32)",
            color: "#d7ffe9",
            cursor: "pointer"
          }}
        >
          Create
        </button>

        <a href="/login" style={{ opacity: 0.85 }}>
          Back to Sign in
        </a>
      </div>
    </div>
  );
}
