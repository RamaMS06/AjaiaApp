"use client";

import { useEffect, useState } from "react";
import type { ShareCandidate } from "@/lib/contracts";
import { fetchApi } from "@/lib/fetchApi";

type UseShareCandidatesOptions = {
  documentId: string;
  query: string;
  /** Only search while the suggestions are visible. */
  enabled: boolean;
  /** Changes when the collaborators change, so people just added drop out of the list. */
  refreshKey: number;
  debounceMs?: number;
};

export function useShareCandidates({
  documentId,
  query,
  enabled,
  refreshKey,
  debounceMs = 200,
}: UseShareCandidatesOptions) {
  const [candidates, setCandidates] = useState<ShareCandidate[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    // `stale` drops the answer of a request that a newer keystroke has already replaced.
    let stale = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      const url = `/api/documents/${documentId}/share-candidates?q=${encodeURIComponent(query)}`;
      const result = await fetchApi(url, undefined, "Couldn't search people");
      if (stale) return;
      setCandidates(result.ok ? (await result.response.json()).users : []);
      setLoading(false);
    }, debounceMs);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [documentId, query, enabled, refreshKey, debounceMs]);

  return { candidates, loading };
}
