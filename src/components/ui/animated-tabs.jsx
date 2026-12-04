import { motion as Motion, useReducedMotion } from "motion/react";

/**
 * Accessible segmented tab bar with spring-animated sliding active pill.
 */
export function AnimatedTabs({
  tabs = [],
  value,
  onChange,
  layoutId = "animated-tab-pill",
  className = "",
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      role="tablist"
      className={`inline-flex flex-wrap items-center gap-1 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-100/80 dark:bg-[#0b101b] p-1 ${className}`}
    >
      {tabs.map((tab) => {
        const active = tab.value === value;
        const Icon = tab.icon;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors focus-visible:outline-none ${
              active
                ? "text-white dark:text-[#070b14]"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {active && (
              <Motion.span
                layoutId={layoutId}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : { type: "spring", stiffness: 460, damping: 34 }
                }
                className="absolute inset-0 rounded-xl bg-slate-950 dark:bg-[#a3e635] shadow-sm"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {Icon && <Icon className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />}
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span
                  className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-mono tabular-nums ${
                    active
                      ? "bg-white/20 text-white dark:bg-slate-950/15 dark:text-[#070b14]"
                      : "bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
