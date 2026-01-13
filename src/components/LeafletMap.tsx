import dynamic from "next/dynamic";

const LeafletMapClient = dynamic(() => import("./LeafletMap.client"), { ssr: false });

export default function LeafletMap() {
  return <LeafletMapClient />;
}
