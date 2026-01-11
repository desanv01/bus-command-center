"use client";

import React from "react";
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function DriverScoreChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <div style={{ height: 280, borderRadius: 16, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", padding: 12 }}>
      <div style={{ fontWeight: 800, marginBottom: 8 }}>Overspeed Trend (sample)</div>
      <ResponsiveContainer width="100%" height="90%">
        <LineChart data={data}>
          <CartesianGrid strokeOpacity={0.2} />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="value" strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
      <div style={{ fontSize: 12, opacity: 0.8 }}>
        Replace this sample with real daily aggregation from history logs when you implement event logging.
      </div>
    </div>
  );
}
