import { useId } from "react";
import { motion as Motion, useReducedMotion } from "motion/react";

/**
 * Crisp vector brand emblem for IoT Labs / InventoryPro.
 */
export function BrandMarkSvg({ className = "w-8 h-8" }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `brand-grad-${uid}`;
  const prefersReducedMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#312e81" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="11"
        fill={`url(#${gradId})`}
      />
      <path
        d="M13 14.5H27M13 25.5H27M20 10V14.5M20 25.5V30"
        stroke="#a3e635"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <rect
        x="13"
        y="14.5"
        width="14"
        height="11"
        rx="3"
        fill="#070b14"
        stroke="#e2e8f0"
        strokeWidth="1.5"
      />
      <Motion.circle
        cx="20"
        cy="20"
        r="2.6"
        fill="#a3e635"
        animate={
          prefersReducedMotion
            ? undefined
            : { opacity: [0.7, 1, 0.7], scale: [0.92, 1.08, 0.92] }
        }
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: "20px 20px" }}
      />
    </svg>
  );
}

/**
 * Custom animated SVG for empty inventory / search states.
 */
export function EmptyInventoryIllustration({ className = "w-44 h-36" }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const glowId = `inv-glow-${uid}`;
  const strokeGrad = `inv-stroke-${uid}`;
  const prefersReducedMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 220 160"
      fill="none"
      role="img"
      aria-label="Empty hardware inventory illustration"
      className={className}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#a3e635" stopOpacity="0.28" />
          <stop offset="65%" stopColor="#4f46e5" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={strokeGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#a3e635" />
        </linearGradient>
      </defs>

      <circle cx="110" cy="80" r="64" fill={`url(#${glowId})`} />

      {/* Circuit board base */}
      <Motion.rect
        x="50"
        y="42"
        width="120"
        height="82"
        rx="16"
        className="fill-white dark:fill-[#0b101b] stroke-slate-300 dark:stroke-slate-700"
        strokeWidth="1.75"
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: "110px 83px" }}
      />

      {/* Stroke-drawn circuit traces */}
      <Motion.path
        d="M66 64H92L102 74H122M66 102H88L98 92H154"
        stroke={`url(#${strokeGrad})`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="1"
        strokeDasharray="1"
        initial={prefersReducedMotion ? false : { strokeDashoffset: 1 }}
        animate={{ strokeDashoffset: 0 }}
        transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Hardware tray slots */}
      <rect
        x="70"
        y="78"
        width="26"
        height="16"
        rx="4"
        className="fill-slate-100 dark:fill-slate-800/80 stroke-slate-300 dark:stroke-slate-700"
        strokeWidth="1.2"
      />
      <circle cx="140" cy="64" r="14" className="fill-indigo-500/10 stroke-indigo-500/70" strokeWidth="1.75" />
      <Motion.path
        d="M150 74L162 86"
        stroke="#a3e635"
        strokeWidth="2.8"
        strokeLinecap="round"
        pathLength="1"
        strokeDasharray="1"
        initial={prefersReducedMotion ? false : { strokeDashoffset: 1 }}
        animate={{ strokeDashoffset: 0 }}
        transition={{ duration: 0.4, delay: 0.45 }}
      />
      <circle cx="140" cy="64" r="4" fill="#a3e635" />
    </svg>
  );
}

/**
 * Custom animated SVG for empty borrow/checkout lists.
 */
export function EmptyBorrowsIllustration({ className = "w-44 h-36" }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `bor-grad-${uid}`;
  const prefersReducedMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 220 160"
      fill="none"
      role="img"
      aria-label="Empty borrow history illustration"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#a3e635" />
        </linearGradient>
      </defs>

      <Motion.rect
        x="58"
        y="30"
        width="104"
        height="102"
        rx="16"
        className="fill-white dark:fill-[#0b101b] stroke-slate-300 dark:stroke-slate-700"
        strokeWidth="1.75"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* Clipboard top notch */}
      <rect
        x="88"
        y="22"
        width="44"
        height="14"
        rx="7"
        className="fill-slate-900 dark:fill-indigo-600"
      />

      {/* Animated ledger lines */}
      {[56, 76, 96].map((y, idx) => (
        <Motion.path
          key={y}
          d={`M76 ${y}H${idx === 1 ? 132 : 144}`}
          stroke={idx === 0 ? `url(#${gradId})` : "currentColor"}
          className={idx === 0 ? "" : "text-slate-300 dark:text-slate-700"}
          strokeWidth="3"
          strokeLinecap="round"
          pathLength="1"
          strokeDasharray="1"
          initial={prefersReducedMotion ? false : { strokeDashoffset: 1 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 0.55, delay: 0.12 + idx * 0.1 }}
        />
      ))}

      {/* Checkmark badge */}
      <circle cx="148" cy="114" r="16" fill="#0f172a" stroke="#a3e635" strokeWidth="2" />
      <Motion.path
        d="M141 114L146 119L156 109"
        stroke="#a3e635"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="1"
        strokeDasharray="1"
        initial={prefersReducedMotion ? false : { strokeDashoffset: 1 }}
        animate={{ strokeDashoffset: 0 }}
        transition={{ duration: 0.5, delay: 0.45 }}
      />
    </svg>
  );
}

/**
 * Custom animated SVG for empty teams / member request lists.
 */
export function EmptyTeamsIllustration({ className = "w-44 h-36" }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `team-grad-${uid}`;
  const prefersReducedMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 220 160"
      fill="none"
      role="img"
      aria-label="Teams network illustration"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#a3e635" />
        </linearGradient>
      </defs>

      <Motion.path
        d="M64 102L110 56L156 102M64 102H156"
        stroke={`url(#${gradId})`}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="1"
        strokeDasharray="1"
        initial={prefersReducedMotion ? false : { strokeDashoffset: 1 }}
        animate={{ strokeDashoffset: 0 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      />

      {[
        { cx: 110, cy: 56, accent: true },
        { cx: 64, cy: 102, accent: false },
        { cx: 156, cy: 102, accent: false },
      ].map((n, i) => (
        <Motion.g
          key={i}
          initial={prefersReducedMotion ? false : { scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.2 + i * 0.1 }}
          style={{ transformOrigin: `${n.cx}px ${n.cy}px` }}
        >
          <circle
            cx={n.cx}
            cy={n.cy}
            r={n.accent ? 18 : 14}
            className="fill-white dark:fill-[#0b101b] stroke-slate-300 dark:stroke-slate-700"
            strokeWidth="2"
          />
          <circle
            cx={n.cx}
            cy={n.cy}
            r={n.accent ? 7 : 5}
            fill={n.accent ? "#a3e635" : "#4f46e5"}
          />
        </Motion.g>
      ))}
    </svg>
  );
}

/**
 * Custom animated SVG for VerifyEmail and EmailVerified pages.
 */
export function EmailVerifyIllustration({
  verified = false,
  className = "w-36 h-28",
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `mail-grad-${uid}`;
  const prefersReducedMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 180 130"
      fill="none"
      role="img"
      aria-label={verified ? "Email verified illustration" : "Email verification pending illustration"}
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#a3e635" />
        </linearGradient>
      </defs>

      <rect
        x="26"
        y="28"
        width="128"
        height="82"
        rx="16"
        className="fill-white dark:fill-[#0b101b] stroke-slate-300 dark:stroke-slate-700"
        strokeWidth="2"
      />

      <Motion.path
        d="M32 36L90 76L148 36"
        stroke={`url(#${gradId})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="1"
        strokeDasharray="1"
        initial={prefersReducedMotion ? false : { strokeDashoffset: 1 }}
        animate={{ strokeDashoffset: 0 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      />

      <circle
        cx="138"
        cy="34"
        r="16"
        fill={verified ? "#a3e635" : "#312e81"}
        className="stroke-white dark:stroke-[#070b14]"
        strokeWidth="3"
      />
      {verified ? (
        <Motion.path
          d="M131 34L136 39L146 29"
          stroke="#0f172a"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1"
          strokeDasharray="1"
          initial={prefersReducedMotion ? false : { strokeDashoffset: 1 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 0.45, delay: 0.35 }}
        />
      ) : (
        <Motion.circle
          cx="138"
          cy="34"
          r="4.5"
          fill="#a3e635"
          animate={
            prefersReducedMotion ? undefined : { scale: [0.85, 1.15, 0.85] }
          }
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "138px 34px" }}
        />
      )}
    </svg>
  );
}

/**
 * Custom animated IoT verification & hardware flow SVG for Auth sidebars.
 */
export function AuthLabIllustration({ className = "w-full max-w-xs h-auto" }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const flowId = `auth-flow-${uid}`;
  const prefersReducedMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 320 140"
      fill="none"
      role="img"
      aria-label="IoT Labs identity and hardware access diagram"
      className={className}
    >
      <defs>
        <linearGradient
          id={flowId}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="0%"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
          <stop offset="50%" stopColor="#a3e635" stopOpacity="1" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0.4" />
          {!prefersReducedMotion && (
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              from="-160 0"
              to="160 0"
              dur="2.8s"
              repeatCount="indefinite"
            />
          )}
        </linearGradient>
      </defs>

      <Motion.path
        d="M54 70H134M186 70H266"
        stroke={`url(#${flowId})`}
        strokeWidth="2.5"
        strokeLinecap="round"
        pathLength="1"
        strokeDasharray="1"
        initial={prefersReducedMotion ? false : { strokeDashoffset: 1 }}
        animate={{ strokeDashoffset: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Left: Roll ID */}
      <rect
        x="16"
        y="46"
        width="44"
        height="48"
        rx="12"
        className="fill-white/10 stroke-white/25"
        strokeWidth="1.5"
      />
      <circle cx="38" cy="64" r="6" fill="#a3e635" />
      <rect x="26" y="76" width="24" height="4" rx="2" fill="white" fillOpacity="0.6" />

      {/* Center: Verified Hub */}
      <rect
        x="130"
        y="36"
        width="60"
        height="68"
        rx="16"
        fill="#070b14"
        stroke="#a3e635"
        strokeWidth="1.75"
      />
      <path
        d="M160 52L164 62L174 66L164 70L160 80L156 70L146 66L156 62Z"
        fill="#a3e635"
      />

      {/* Right: Hardware */}
      <rect
        x="260"
        y="46"
        width="44"
        height="48"
        rx="12"
        className="fill-white/10 stroke-white/25"
        strokeWidth="1.5"
      />
      <rect x="272" y="58" width="20" height="20" rx="4" stroke="#a3e635" strokeWidth="1.6" />
      <circle cx="282" cy="68" r="3" fill="#a3e635" />
    </svg>
  );
}
