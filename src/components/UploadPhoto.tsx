"use client";

import React, { useState } from "react";
import { storage } from "@/lib/firebaseClient";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function UploadPhoto({ path, onDone }: { path: string; onDone: (url: string) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <input
        type="file"
        accept="image/*"
        disabled={busy}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setBusy(true);
          try {
            const r = ref(storage, path);
            await uploadBytes(r, f);
            const url = await getDownloadURL(r);
            onDone(url);
          } finally {
            setBusy(false);
          }
        }}
      />
      <div style={{ fontSize: 12, opacity: 0.8 }}>
        {busy ? "Uploading..." : "Upload driver photo to Firebase Storage"}
      </div>
    </div>
  );
}
