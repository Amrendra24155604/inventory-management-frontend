import { useEffect, useState } from "react";
import { AnimatePresence, motion as Motion, useReducedMotion } from "motion/react";
import { RefreshCw, WifiOff } from "lucide-react";
import {
  ensureBackendReady,
  getBackendStatus,
  subscribeBackendStatus,
} from "../../utils/backendLifecycle.js";

/**
 * Non-blocking status pill shown while Render free-tier backend is waking up
 * or if the readiness check times out.
 */
export function BackendStatusBanner() {
  const prefersReducedMotion = useReducedMotion();
  const [status, setStatus] = useState(getBackendStatus);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let delayTimer = null;
    const unsub = subscribeBackendStatus((next) => {
      setStatus(next);
      if (delayTimer) {
        clearTimeout(delayTimer);
        delayTimer = null;
      }
      if (next === "waking") {
        // Brief 400ms grace period so already-awake backends never flash the pill
        delayTimer = setTimeout(() => setVisible(true), 400);
      } else if (next === "unavailable") {
        setVisible(true);
      } else {
        setVisible(false);
      }
    });

    return () => {
      unsub();
      if (delayTimer) clearTimeout(delayTimer);
    };
  }, []);

  const show = visible && (status === "waking" || status === "unavailable");

  return (
    <AnimatePresence>
      {show && (
        <Motion.div
          role="status"
          aria-live="polite"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="fixed top-[4.25rem] left-1/2 -translate-x-1/2 z-40 pointer-events-auto"
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-indigo-950/15 dark:border-slate-700/90 bg-white/95 dark:bg-[#070b14]/95 px-3.5 py-1.5 text-xs font-mono text-slate-700 dark:text-slate-200 shadow-lg backdrop-blur-md whitespace-nowrap">
            {status === "waking" ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#a3e635] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#a3e635]" />
                </span>
                <span>Connecting to lab server…</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                <span>Lab server unreachable</span>
                <button
                  type="button"
                  onClick={() => ensureBackendReady({ force: true })}
                  className="inline-flex items-center gap-1 rounded-full bg-[#a3e635] px-2.5 py-0.5 text-[11px] font-semibold text-slate-950 hover:bg-[#bef264] transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              </>
            )}
          </div>
        </Motion.div>
      )}
    </AnimatePresence>
  );
}
