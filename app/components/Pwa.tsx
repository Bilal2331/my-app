"use client";

import { useEffect, useState } from "react";
import { brand } from "../lib/brand";

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function Pwa() {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
    };
    const onInstalled = () => {
      setDeferred(null);
      setHidden(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!deferred || hidden) return null;

  return (
    <button
      onClick={async () => {
        await deferred.prompt();
        await deferred.userChoice;
        setDeferred(null);
      }}
      style={{
        position: "fixed",
        right: "16px",
        bottom: "calc(16px + env(safe-area-inset-bottom, 0px))",
        zIndex: 40,
        background: brand.colors.primary,
        color: "#fff",
        border: 0,
        borderRadius: "999px",
        padding: "10px 16px",
        fontSize: "13px",
        fontWeight: 700,
        boxShadow: "0 6px 20px rgba(79,70,229,.4)",
        cursor: "pointer",
      }}
    >
      ⬇ Install {brand.name}
    </button>
  );
}
