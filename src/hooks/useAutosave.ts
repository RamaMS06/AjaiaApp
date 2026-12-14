"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { DocumentDetail } from "@/lib/contracts";

export type SaveStatus = "saved" | "unsaved" | "saving" | "error" | "conflict";

type Patch = { title?: string; content?: Record<string, unknown> };
type PatchResult =
  { ok: true; document: DocumentDetail } | { ok: false; conflict: boolean; message: string };

export type TitleResult = { ok: true; title: string } | { ok: false; message: string };

type UseAutosaveOptions = {
  documentId: string;
  initial: { title: string; updatedAt: number };
  debounceMs?: number;
};

async function patchDocument(
  documentId: string,
  patch: Patch,
  baseUpdatedAt: number,
): Promise<PatchResult> {
  try {
    const response = await fetch(`/api/documents/${documentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...patch, baseUpdatedAt }),
    });
    if (response.ok) return { ok: true, document: (await response.json()).document };
    const body = await response.json().catch(() => null);
    return {
      ok: false,
      conflict: response.status === 409,
      message: body?.error?.message ?? "Couldn't save",
    };
  } catch {
    return { ok: false, conflict: false, message: "Couldn't reach the server" };
  }
}

/**
 * Owns every save of one document (content autosave and title), because each save bumps
 * `updatedAt` and the next one must echo it back. Saves run one at a time, in order.
 */
export function useAutosave({ documentId, initial, debounceMs = 1000 }: UseAutosaveOptions) {
  const [title, setTitle] = useState(initial.title);
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [message, setMessage] = useState<string | null>(null);

  const version = useRef(initial.updatedAt);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const latestContent = useRef<Patch["content"]>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const dirty = useRef(false);
  const inFlight = useRef(0);
  const failure = useRef<string | null>(null);
  const conflict = useRef<string | null>(null);
  const leaving = useRef(false);

  // One place that turns the refs into what the user sees.
  const settle = useCallback(() => {
    setMessage(conflict.current ?? failure.current);
    if (conflict.current) return setStatus("conflict");
    if (inFlight.current > 0) return setStatus("saving");
    if (failure.current) return setStatus("error");
    setStatus(dirty.current ? "unsaved" : "saved");
  }, []);

  const send = useCallback(
    async (patch: Patch): Promise<PatchResult> => {
      inFlight.current += 1;
      settle();
      const run = queue.current.then(async () => {
        const result = await patchDocument(documentId, patch, version.current);
        if (result.ok) version.current = result.document.updatedAt;
        return result;
      });
      queue.current = run; // patchDocument never rejects, so the chain stays alive
      const result = await run;
      inFlight.current -= 1;
      if (!result.ok && result.conflict) conflict.current = result.message;
      return result;
    },
    [documentId, settle],
  );

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    if (!dirty.current || conflict.current) return;

    dirty.current = false;
    const result = await send({ content: latestContent.current });
    if (result.ok) failure.current = null;
    else {
      dirty.current = true;
      if (!result.conflict) failure.current = result.message;
    }
    settle();
  }, [send, settle]);

  const changeContent = useCallback(
    (content: Record<string, unknown>) => {
      if (conflict.current) return;
      latestContent.current = content;
      dirty.current = true;
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, debounceMs);
      settle();
    },
    [flush, settle, debounceMs],
  );

  const saveTitle = useCallback(
    async (next: string): Promise<TitleResult> => {
      const result = await send({ title: next });
      settle();
      if (!result.ok) return { ok: false, message: result.message };
      setTitle(result.document.title);
      return { ok: true, title: result.document.title };
    },
    [send, settle],
  );

  // Never lose edits: save when the tab is hidden or the editor unmounts (e.g. "Back").
  useEffect(() => {
    const onHidden = () => document.visibilityState === "hidden" && void flush();
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      document.removeEventListener("visibilitychange", onHidden);
      void flush();
    };
  }, [flush]);

  // Warn before leaving with anything that is not safely saved.
  useEffect(() => {
    if (status === "saved") return;
    const warn = (event: BeforeUnloadEvent) => {
      if (!leaving.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);

  // An explicit Reload (conflict state) is the user's choice, so it must not trigger the warning.
  const reload = useCallback(() => {
    leaving.current = true;
    window.location.reload();
  }, []);

  return { title, status, message, changeContent, saveTitle, retry: flush, reload };
}
