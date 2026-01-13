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
  lastSeen?: number;
};

export type LiveGps = {
  lat?: number;
  lng?: number;
  speedKmh?: number;
  timestamp?: number;
  mode?: string;
  // keep anything else coming from old nodes
  [k: string]: any;
};

/**
 * Where your live GPS actually exists in RTDB (Option B1).
 * This supports BOTH:
 *  - old nodes like "/Bus 2", "/Ambulance 2"
 *  - and the newer "/Live/Vehicle2" style (if you ever use later)
 */
export const LIVE_SOURCES: Record<string, string> = {
  Vehicle1: "/Bus 1",
  Vehicle2: "/Ambulance 2",
  Vehicle3: "/Bus 2",      // <-- your device currently (change when ready)
  Vehicle4: "/Bus 4",
  Vehicle5: "/Bus5"
};

/** Normalize different node shapes into { lat, lng, speedKmh, timestamp, mode } */
function normalizeLive(sourcePath: string, raw: any): LiveGps | null {
  if (!raw || typeof raw !== "object") return null;

  const lat =
    typeof raw.latitude === "number"
      ? raw.latitude
      : typeof raw.latitude === "string"
      ? Number(raw.latitude)
      : typeof raw.lat === "number"
      ? raw.lat
      : typeof raw.lat === "string"
      ? Number(raw.lat)
      : undefined;

  const lng =
    typeof raw.longitude === "number"
      ? raw.longitude
      : typeof raw.longitude === "string"
      ? Number(raw.longitude)
      : typeof raw.lng === "number"
      ? raw.lng
      : typeof raw.lng === "string"
      ? Number(raw.lng)
      : undefined;

  const speedKmh =
    typeof raw.Speed === "number"
      ? raw.Speed
      : typeof raw.Speed === "string"
      ? Number(raw.Speed)
      : typeof raw.speedKmh === "number"
      ? raw.speedKmh
      : typeof raw.speedKmh === "string"
      ? Number(raw.speedKmh)
      : typeof raw.speed === "number"
      ? raw.speed
      : typeof raw.speed === "string"
      ? Number(raw.speed)
      : 0;

  const mode =
    typeof raw.Mode === "string"
      ? raw.Mode
      : typeof raw.mode === "string"
      ? raw.mode
      : undefined;

  // fallback timestamp if older nodes don't have one
  const timestamp =
    typeof raw.timestamp === "number"
      ? raw.timestamp
      : typeof raw.timestamp === "string"
      ? Number(raw.timestamp)
      : Date.now();

  if (!Number.isFinite(lat as number) || !Number.isFinite(lng as number)) return null;

  return {
    ...raw,
    lat: lat as number,
    lng: lng as number,
    speedKmh: Number.isFinite(speedKmh) ? speedKmh : 0,
    timestamp,
    mode,
    source: sourcePath
  };
}

export function subscribeVehicles(cb: (data: Record<string, VehicleInfo>) => void) {
  const r = ref(db, "Vehicles");
  return onValue(r, (snap) => cb(snap.val() || {}));
}

export async function updateVehicle(vehicleId: VehicleId, patch: Partial<VehicleInfo>) {
  const r = ref(db, `Vehicles/${vehicleId}`);
  await update(r, patch);
}

/**
 * ✅ Option B1 subscriber:
 * Subscribe to multiple RTDB roots (Bus 2, Ambulance 2, Bus5, etc)
 * and emit a normalized object keyed by VehicleId.
 *
 * IMPORTANT: sources can be:
 *  - an array of paths: ["/Bus 2", "/Ambulance 2"]
 *  - OR a mapping object: { Vehicle2: "/Ambulance 2", Vehicle5: "/Bus5" }
 */
export function subscribeLiveGpsSources(
  cb: (data: Record<string, LiveGps>) => void,
  sources: string[] | Record<string, string> = LIVE_SOURCES
) {
  const liveByVehicle: Record<string, LiveGps> = {};
  const unsubs: Array<() => void> = [];

  // ✅ Make sure we always loop an array of entries
  const entries: Array<[string, string]> = Array.isArray(sources)
    ? sources.map((p) => [p, p])
    : Object.entries(sources);

  entries.forEach(([vehicleKey, path]) => {
    const r = ref(db, path.replace(/^\//, "")); // Firebase ref shouldn't start with "/"
    const unsub = onValue(r, (snap) => {
      const normalized = normalizeLive(path, snap.val());
      if (normalized) {
        // Use VehicleX as the key in your UI, NOT the source name
        liveByVehicle[vehicleKey] = normalized;
      } else {
        // If no valid data, remove it so marker can disappear
        delete liveByVehicle[vehicleKey];
      }
      cb({ ...liveByVehicle });
    });
    unsubs.push(unsub);
  });

  return () => {
    unsubs.forEach((fn) => fn());
  };
}

/**
 * Backward-compat: if some components still call subscribeLiveGps(),
 * route it to B1 subscriber.
 */
export function subscribeLiveGps(cb: (data: Record<string, LiveGps>) => void) {
  return subscribeLiveGpsSources(cb, LIVE_SOURCES);
}

export async function getOnce(path: string) {
  const snap = await get(child(ref(db), path));
  return snap.val();
}
