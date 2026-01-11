"use client";

import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";

export default function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  if (loading) return <div style={{ padding: 24 }}>Loading...</div>;
  if (!user) return null;

  return <>{children}</>;
}
