import { motion as Motion, useReducedMotion } from "motion/react";

/**
 * Unified responsive page header for workspace and dashboard routes.
 */
export function PageHeader({
  title,
  subtitle,
  icon: Icon,
  actions,
  className = "",
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <Motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8 ${className}`}
    >
      <div className="space-y-1.5">
        <div className="flex items-center gap-3">
          {Icon && (
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-200/80 dark:bg-[#0b101b] dark:text-[#a3e635] dark:border-slate-800">
              <Icon className="w-5 h-5" strokeWidth={1.9} aria-hidden="true" />
            </span>
          )}
          <h1 className="type-page-title font-bold text-slate-900 dark:text-white font-display">
            {title}
          </h1>
        </div>
        {subtitle && (
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
      )}
    </Motion.div>
  );
}
