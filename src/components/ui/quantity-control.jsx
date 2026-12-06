import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion as Motion, useReducedMotion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Interactive hardware quantity selector with:
 * - Animated directional rolling counter + direct numeric typing
 * - Press-and-hold auto-repeat on +/- buttons
 * - Quick preset chips (1, 5, 10, Max) filtered by available stock
 * - Live stock allocation bar
 */
export function QuantityControl({
  id,
  value = 1,
  max = 999,
  onChange,
  inputRef,
  compact = false,
  className = "",
}) {
  const prefersReducedMotion = useReducedMotion();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const [direction, setDirection] = useState(1);
  const prevValueRef = useRef(value);
  const holdTimeoutRef = useRef(null);
  const holdIntervalRef = useRef(null);

  useEffect(() => {
    if (value !== prevValueRef.current) {
      setDirection(value > prevValueRef.current ? 1 : -1);
      prevValueRef.current = value;
    }
    if (!editing) {
      setDraft(String(value));
    }
  }, [value, editing]);

  const stopHold = () => {
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  };

  useEffect(() => stopHold, []);

  const stepBy = (delta) => {
    onChange((prev) => {
      const base = typeof prev === "number" ? prev : value;
      return Math.max(1, Math.min(base + delta, max));
    });
  };

  const startHold = (delta) => {
    stopHold();
    stepBy(delta);
    holdTimeoutRef.current = setTimeout(() => {
      holdIntervalRef.current = setInterval(() => {
        stepBy(delta);
      }, 75);
    }, 320);
  };

  const commitDraft = () => {
    setEditing(false);
    const parsed = parseInt(draft, 10);
    if (Number.isNaN(parsed) || parsed < 1) {
      onChange(1);
      setDraft("1");
    } else {
      const clamped = Math.min(parsed, max);
      onChange(clamped);
      setDraft(String(clamped));
    }
  };

  const handleWheel = (e) => {
    if (editing) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.deltaY < 0) {
      stepBy(1);
    } else if (e.deltaY > 0) {
      stepBy(-1);
    }
  };

  const presets = [1, 5, 10].filter((n) => n < max);
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div
      className={cn("w-full space-y-2.5 select-none", className)}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {/* Top Row: Stepper Pill (supports mouse-wheel scroll) + Direct Input + Stock Ratio */}
      <div className="flex items-center justify-between gap-2">
        <div
          onWheel={handleWheel}
          title="Scroll wheel or tap +/- to adjust quantity"
          className="inline-flex items-center rounded-full border border-indigo-950/15 dark:border-slate-700 bg-white dark:bg-slate-950 p-1 shadow-xs"
        >
          <Motion.button
            type="button"
            aria-label="Decrease quantity"
            disabled={value <= 1}
            onPointerDown={() => value > 1 && startHold(-1)}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            whileTap={prefersReducedMotion || value <= 1 ? undefined : { scale: 0.86 }}
            className={cn(
              "inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer",
              value <= 1
                ? "text-slate-300 dark:text-slate-700 cursor-not-allowed"
                : "bg-slate-100 text-slate-700 hover:bg-indigo-100 hover:text-indigo-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-indigo-500/20 dark:hover:text-[#a3e635]"
            )}
          >
            <Minus className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
          </Motion.button>

          {/* Animated Rolling Number or Direct Input */}
          <div className="relative min-w-[3.1rem] h-7 flex items-center justify-center overflow-hidden px-1">
            {editing ? (
              <input
                id={id}
                ref={inputRef}
                type="number"
                min={1}
                max={max}
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onBlur={commitDraft}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    commitDraft();
                  } else if (e.key === "Escape") {
                    setEditing(false);
                    setDraft(String(value));
                  }
                }}
                aria-label="Quantity"
                className="w-12 text-center bg-transparent text-sm font-mono font-bold text-slate-900 dark:text-white focus:outline-none tabular-nums"
              />
            ) : (
              <button
                id={id}
                ref={inputRef}
                type="button"
                onClick={() => {
                  setDraft(String(value));
                  setEditing(true);
                }}
                title="Click to type exact quantity"
                className="w-full h-full flex items-center justify-center rounded-md hover:bg-slate-100/80 dark:hover:bg-slate-900/80 transition-colors cursor-text"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <Motion.span
                    key={value}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { y: direction * 12, opacity: 0 }
                    }
                    animate={{ y: 0, opacity: 1 }}
                    exit={
                      prefersReducedMotion
                        ? undefined
                        : { y: direction * -12, opacity: 0 }
                    }
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="text-sm font-mono font-bold text-slate-900 dark:text-white tabular-nums"
                  >
                    {value}
                  </Motion.span>
                </AnimatePresence>
              </button>
            )}
          </div>

          <Motion.button
            type="button"
            aria-label="Increase quantity"
            disabled={value >= max}
            onPointerDown={() => value < max && startHold(1)}
            onPointerUp={stopHold}
            onPointerLeave={stopHold}
            onPointerCancel={stopHold}
            whileTap={prefersReducedMotion || value >= max ? undefined : { scale: 0.86 }}
            className={cn(
              "inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer",
              value >= max
                ? "text-slate-300 dark:text-slate-700 cursor-not-allowed"
                : "bg-[#a3e635] text-slate-950 hover:bg-[#bef264] shadow-xs"
            )}
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.4} aria-hidden="true" />
          </Motion.button>
        </div>

        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          {value} / {max}
        </span>
      </div>

      {/* Interactive Draggable Stock Slider + Quick Presets (hidden in compact modal mode) */}
      {!compact && max > 1 && (
        <div className="space-y-2">
          {/* Draggable / Scrollable Stock Allocation Slider */}
          <div className="relative h-5 flex items-center group">
            <div className="h-2 w-full rounded-full bg-slate-200/90 dark:bg-slate-800 overflow-hidden">
              <Motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#4f46e5] to-[#a3e635]"
                initial={false}
                animate={{ width: `${pct}%` }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 0.1, ease: [0.16, 1, 0.3, 1] }
                }
              />
            </div>
            <Motion.div
              className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3.5 w-3.5 rounded-full bg-[#a3e635] border-2 border-slate-950 dark:border-white shadow-sm transition-transform group-hover:scale-125"
              initial={false}
              animate={{ left: `${pct}%` }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.1, ease: [0.16, 1, 0.3, 1] }
              }
            />
            <input
              type="range"
              min={1}
              max={max}
              value={value}
              onChange={(e) => onChange(Number(e.target.value))}
              aria-label="Slide to select quantity"
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize touch-pan-y"
            />
          </div>

          {/* Quick-Tap Preset Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {presets.map((preset) => {
              const isPresetActive = value === preset;
              return (
                <Motion.button
                  key={preset}
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                  onClick={() => onChange(preset)}
                  className={cn(
                    "px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold border transition-colors cursor-pointer",
                    isPresetActive
                      ? "border-[#84cc16] bg-[#a3e635] text-slate-950"
                      : "border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:border-indigo-400"
                  )}
                >
                  ×{preset}
                </Motion.button>
              );
            })}
            <Motion.button
              type="button"
              whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
              onClick={() => onChange(max)}
              className={cn(
                "px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold border transition-colors cursor-pointer",
                value === max
                  ? "border-[#84cc16] bg-[#a3e635] text-slate-950"
                  : "border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:border-indigo-400"
              )}
            >
              Max
            </Motion.button>
          </div>
        </div>
      )}
    </div>
  );
}
