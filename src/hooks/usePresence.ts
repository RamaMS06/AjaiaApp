"use client";

import { useEffect, useState } from "react";
import { PRESENCE_HEARTBEAT_MS, type Person } from "@/lib/contracts";
import { fetchApi } from "@/lib/fetchApi";

/**
 * Announces that this tab has the document open and returns who else does.
 * Beats only while the tab is visible, and says goodbye when the page is left or closed,
 * so a background or dead tab stops counting as "active".
 */
export function usePresence(documentId: string, currentUserId: string): Person[] {
  const [viewers, setViewers] = useState<Person[]>([]);

  useEffect(() => {
    const url = `/api/documents/${documentId}/presence`;
    let stopped = false;

    function leave() {
      // keepalive lets the request finish while the page is closing.
      void fetch(url, { method: "DELETE", keepalive: true }).catch(() => undefined);
    }

    function stop() {
      stopped = true;
      clearInterval(timer);
    }

    async function beat() {
      if (document.hidden || stopped) return;
      const init = {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ userId: currentUserId }),
      };
      const result = await fetchApi(url, init, "Couldn't update who is viewing");
      if (stopped) return;
      // Signed out, or another user signed in on this browser: this tab must stop impersonating.
      if (!result.ok && result.status === 401) return stop();
      // Any other failure keeps the last known list; the next beat recovers on its own.
      if (result.ok) setViewers((await result.response.json()).viewers);
    }

    void beat();
    const timer = setInterval(beat, PRESENCE_HEARTBEAT_MS);
    document.addEventListener("visibilitychange", beat);
    // Closing a tab or window does not run React cleanup; `pagehide` is the reliable signal.
    window.addEventListener("pagehide", leave);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", beat);
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, [documentId, currentUserId]);

  return viewers;
}
