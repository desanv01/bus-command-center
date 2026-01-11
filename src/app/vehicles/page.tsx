"use client";

import React, { useEffect, useMemo, useState } from "react";
import Protected from "@/components/Protected";
import AppShell from "@/components/AppShell";
import { VEHICLES, VehicleId, VehicleInfo, subscribeVehicles, updateVehicle } from "@/lib/rtdb";
import UploadPhoto from "@/components/UploadPhoto";

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Record<string, VehicleInfo>>({});
  const [selected, setSelected] = useState<VehicleId>("Vehicle1");
  const v = vehicles[selected] || {};

  const [form, setForm] = useState<VehicleInfo>({});

  useEffect(() => {
    const unsub = subscribeVehicles(setVehicles);
    return () => unsub();
  }, []);

  useEffect(() => {
    setForm(v);
  }, [selected, v.CarPlate, v.CarType, v.Name, v.PhoneNumber, v.Trip, v.Status, v.PhotoUrl]);

  const photoPath = useMemo(() => `drivers/${selected}.jpg`, [selected]);

  return (
    <Protected>
      <AppShell>
        <div style={{ display: "grid", gap: 14, gridTemplateColumns: "320px 1fr" }}>
          <div
            style={{
              padding: 14,
              borderRadius: 16,
              border: "1px solid rgba(255,255,255,0.08)",
              background: "rgba(255,255,255,0.04)"
            }}
          >
            <div style={{ fontWeight: 800 }}>Select Vehicle</div>
            <div style={{ height: 10 }} />
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value as VehicleId)}
              style={{ width: "100%", padding: 12, borderRadius: 12 }}
            >
              {VEHICLES.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>

            <div style={{ height: 12 }} />
            {form.PhotoUrl && (
              <img
                src={form.PhotoUrl}
                alt="Driver"
                style={{ width: "100%", borderRadius: 12, border: "1px solid rgba(255,255,255,0.10)" }}
              />
            )}

            <div style={{ height: 12 }} />
            <UploadPhoto
              path={photoPath}
              onDone={(url) => setForm((p) => ({ ...p, PhotoUrl: url }))}
            />
          </div>

          <div
            style={{
              padding: 14,
              borderRadius: 16,
              border: "1px solid rgba(255,255,255,0.08)",
              background: "rgba(255,255,255,0.04)"
            }}
          >
            <div style={{ fontWeight: 800 }}>Vehicle & Driver Details</div>
            <div style={{ height: 12 }} />

            <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(2, minmax(0,1fr))" }}>
              {[
                ["CarPlate", "Car Plate"],
                ["CarType", "Car Type"],
                ["Name", "Driver Name"],
                ["PhoneNumber", "Phone Number"],
                ["Trip", "Trip"]
              ].map(([k, label]) => (
                <div key={k} style={{ display: "grid", gap: 6 }}>
                  <div style={{ fontSize: 12, opacity: 0.85 }}>{label}</div>
                  <input
                    value={(form as any)[k] || ""}
                    onChange={(e) => setForm((p) => ({ ...p, [k]: e.target.value }))}
                    style={{ padding: 12, borderRadius: 12, border: "1px solid rgba(255,255,255,0.12)" }}
                  />
                </div>
              ))}

              <div style={{ display: "grid", gap: 6 }}>
                <div style={{ fontSize: 12, opacity: 0.85 }}>Status</div>
                <select
                  value={form.Status || "Standby"}
                  onChange={(e) => setForm((p) => ({ ...p, Status: e.target.value as any }))}
                  style={{ padding: 12, borderRadius: 12 }}
                >
                  <option value="Active">Active</option>
                  <option value="Standby">Standby</option>
                  <option value="Breakdown">Breakdown</option>
                </select>
              </div>
            </div>

            <div style={{ height: 14 }} />

            <button
              onClick={async () => {
                await updateVehicle(selected, form);
                alert("Saved!");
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
              Save Changes
            </button>
          </div>
        </div>
      </AppShell>
    </Protected>
  );
}
