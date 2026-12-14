"use client";

import { useEffect, useState } from "react";
import { PRESENCE_HEARTBEAT_MS, type Person } from "@/lib/contracts";
import { fetchApi } from "@/lib/fetchApi";

/**
 * Announces that this tab has the document open and returns who else does.
 * Beats only while the tab is visible, so a background tab stops counting as "active".
 */
export function usePresence(documentId: string): Person[] {
  const [viewers, setViewers] = useState<Person[]>([]);

  useEffect(() => {
    const url = `/api/documents/${documentId}/presence`;
    let stopped = false;

    async function beat() {
      if (document.hidden) return;
      const result = await fetchApi(url, { method: "POST" }, "Couldn't update who is viewing");
      // A failed beat keeps the last known list; the next one recovers on its own.
      if (stopped || !result.ok) return;
      setViewers((await result.response.json()).viewers);
    }

    void beat();
    const timer = setInterval(beat, PRESENCE_HEARTBEAT_MS);
    document.addEventListener("visibilitychange", beat);
    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", beat);
      // keepalive lets the request finish while the page is closing.
      void fetch(url, { method: "DELETE", keepalive: true }).catch(() => undefined);
    };
  }, [documentId]);

  return viewers;
}
