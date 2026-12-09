import { useEffect, useState } from "react";
import { AnimatePresence, motion as Motion, useReducedMotion } from "motion/react";
import { RefreshCw, WifiOff } from "lucide-react";
import {
  ensureBackendReady,
  getBackendStatus,
  subscribeBackendStatus,
} from "../../utils/backendLifecycle.js";

const CONNECTING_MESSAGES = [
  "Connecting to server",
  "Waking up lab server",
  "Establishing secure connection",
  "Checking server availability",
  "Synchronizing your workspace",
  "Almost there",
];

/**
 * Minimal, SaaS-grade full-screen server connection & recovery overlay.
 * Preserves the 400ms grace period so already-awake servers never flash.
 */
export function BackendStatusBanner() {
  const prefersReducedMotion = useReducedMotion();
  const [status, setStatus] = useState(getBackendStatus);
  const [visible, setVisible] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    let delayTimer = null;
    const unsub = subscribeBackendStatus((next) => {
      setStatus(next);
      if (delayTimer) {
        clearTimeout(delayTimer);
        delayTimer = null;
      }
      if (next === "waking") {
        setMessageIndex(0);
        // 400ms grace period so fast / already-awake connections never flash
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

  useEffect(() => {
    if (!show || status !== "waking" || prefersReducedMotion) return;
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % CONNECTING_MESSAGES.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [show, status, prefersReducedMotion]);

  return (
    <AnimatePresence>
      {show && (
        <Motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.05 : 0.3,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="fixed inset-0 z-[90] flex items-center justify-center px-6 bg-white/75 dark:bg-[#05070c]/80 backdrop-blur-md"
        >
          <Motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{
              duration: prefersReducedMotion ? 0.05 : 0.3,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex w-full max-w-sm flex-col items-center text-center"
          >
            {/* Indicator */}
            <div className="mb-5 flex h-11 w-11 items-center justify-center">
              {status === "waking" ? (
                <div className="relative flex h-10 w-10 items-center justify-center">
                  <Motion.svg
                    viewBox="0 0 40 40"
                    className="h-10 w-10"
                    animate={prefersReducedMotion ? undefined : { rotate: 360 }}
                    transition={{
                      duration: 1.35,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    aria-hidden="true"
                  >
                    <circle
                      cx="20"
                      cy="20"
                      r="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="text-slate-900/10 dark:text-white/10"
                    />
                    <circle
                      cx="20"
                      cy="20"
                      r="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray="34 68"
                      className="text-indigo-600 dark:text-[#a3e635]"
                    />
                  </Motion.svg>
                  <Motion.span
                    aria-hidden="true"
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { opacity: [0.45, 1, 0.45], scale: [0.9, 1.05, 0.9] }
                    }
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute h-2 w-2 rounded-full bg-indigo-600 dark:bg-[#a3e635]"
                  />
                </div>
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <WifiOff className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                </div>
              )}
            </div>

            {/* Heading */}
            <h2 className="text-base sm:text-lg font-medium tracking-tight text-slate-900 dark:text-slate-100">
              {status === "waking"
                ? "Connecting to your workspace"
                : "Couldn't connect to server"}
            </h2>

            {/* Transitioning Status Message / Error Subtext */}
            {status === "waking" ? (
              <div className="relative mt-2 h-6 w-full overflow-hidden">
                <AnimatePresence initial={false}>
                  <Motion.p
                    key={messageIndex}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 12 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -12 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.05 : 0.38,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="absolute inset-0 flex items-center justify-center text-sm font-normal text-slate-500 dark:text-slate-400"
                  >
                    {CONNECTING_MESSAGES[messageIndex]}
                  </Motion.p>
                </AnimatePresence>
              </div>
            ) : (
              <div className="mt-2 flex flex-col items-center space-y-5">
                <p className="text-sm font-normal text-slate-500 dark:text-slate-400 max-w-xs">
                  The server didn&apos;t respond in time. Please check your connection and try again.
                </p>
                <button
                  type="button"
                  onClick={() => ensureBackendReady({ force: true })}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 dark:bg-[#a3e635] px-5 py-2 text-sm font-medium text-white dark:text-slate-950 hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                  <span>Retry</span>
                </button>
              </div>
            )}
          </Motion.div>
        </Motion.div>
      )}
    </AnimatePresence>
  );
}
