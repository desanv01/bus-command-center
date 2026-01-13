import dynamic from "next/dynamic";
import type { TrackPoint } from "@/lib/sheets";

const HistoryPlaybackClient = dynamic(() => import("./HistoryPlayback.client"), { ssr: false });

export default function HistoryPlayback(props: { points: TrackPoint[]; speedLimitKmh: number }) {
  return <HistoryPlaybackClient {...props} />;
}
