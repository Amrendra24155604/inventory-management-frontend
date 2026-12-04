import { motion as Motion, useReducedMotion } from "motion/react";

/**
 * Consistent empty state container with custom SVG illustration slot and optional CTA.
 */
export function EmptyState({
  illustration,
  title,
  description,
  action,
  className = "",
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <Motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`flex flex-col items-center justify-center text-center rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#0b101b]/85 px-6 py-12 sm:py-16 shadow-sm ${className}`}
    >
      {illustration && <div className="mb-4">{illustration}</div>}
      <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
        {title}
      </h3>
      {description && (
        <p className="mt-2 max-w-md text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </Motion.div>
  );
}
