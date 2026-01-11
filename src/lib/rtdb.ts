import { db } from "./firebaseClient";
import { ref, onValue, update, get, child } from "firebase/database";

export type VehicleId = "Vehicle1" | "Vehicle2" | "Vehicle3" | "Vehicle4" | "Vehicle5";

export const VEHICLES: VehicleId[] = ["Vehicle1", "Vehicle2", "Vehicle3", "Vehicle4", "Vehicle5"];

export type VehicleInfo = {
  CarPlate?: string;
  CarType?: string;
  Name?: string;
  PhoneNumber?: string;
  Trip?: string;
  Status?: "Active" | "Breakdown" | "Standby";
  PhotoUrl?: string;
  lastSeen?: number; // you will write this from GPS_tracking.py upgrade
};

export type LiveGps = {
  lat?: number;
  lng?: number;
  speedKmh?: number;
  timestamp?: number;
};

export function subscribeVehicles(cb: (data: Record<string, VehicleInfo>) => void) {
  const r = ref(db, "Vehicles");
  return onValue(r, (snap) => cb(snap.val() || {}));
}

export async function updateVehicle(vehicleId: VehicleId, patch: Partial<VehicleInfo>) {
  const r = ref(db, `Vehicles/${vehicleId}`);
  await update(r, patch);
}

export function subscribeLiveGps(cb: (data: Record<string, LiveGps>) => void) {
  // keep compatible with your old DB naming like "Ambulance", "Ambulance 2" etc
  const r = ref(db, "Live");
  return onValue(r, (snap) => cb(snap.val() || {}));
}

export async function getOnce(path: string) {
  const snap = await get(child(ref(db), path));
  return snap.val();
}
