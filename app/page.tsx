"use client";

import { useEffect } from "react";
import { AppProvider } from "@/lib/store";
import { AsdeApp } from "@/components/asde-app";

export default function Home() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  return (
    <AppProvider>
      <AsdeApp />
    </AppProvider>
  );
}
