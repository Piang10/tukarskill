import { useCallback, useEffect, useRef, useState } from "react";

import { SEED, parseStored, type AppData } from "@/lib/tukarskill";

const KEY = "tukarskill-data-v1";

/** Demo data kept in this browser, with a short status message for feedback. */
export function useTukarSkill() {
  const [data, setData] = useState<AppData>(SEED);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const stored = parseStored(window.localStorage.getItem(KEY));
      if (stored) setData(stored);
    } catch {
      // Storage unavailable: keep the samples.
    }
    loaded.current = true;
  }, []);

  const update = useCallback((fn: (d: AppData) => AppData) => {
    setData((prev) => {
      const next = fn(prev);
      if (loaded.current) {
        try {
          window.localStorage.setItem(KEY, JSON.stringify(next));
        } catch {
          // Ignore a full or blocked storage; the change still shows on screen.
        }
      }
      return next;
    });
  }, []);

  const notify = useCallback((text: string) => setToast({ id: Date.now(), text }), []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  return { data, update, notify, toast };
}
