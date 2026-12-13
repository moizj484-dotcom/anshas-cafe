import { useEffect } from "react";
/** Runs `load` now and every `ms` while the tab is visible. Re-subscribes when deps change. */
export function usePoll(load: () => Promise<void>, ms: number, deps: unknown[]) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { const run = () => { if (document.visibilityState === "visible") void load(); }; run(); const id = setInterval(run, ms); return () => clearInterval(id); }, deps);
}
