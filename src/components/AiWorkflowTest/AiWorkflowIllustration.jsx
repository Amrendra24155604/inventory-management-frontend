import { useId, useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, useReducedMotion } from "motion/react";
import { gsap, useGSAP } from "../../lib/gsap";

const OUTPUT_NODES = [
  { id: "validate", label: "Validate", cy: 76, delay: 0 },
  { id: "route", label: "Orchestrate", cy: 150, delay: 0.08 },
  { id: "ship", label: "Execute", cy: 224, delay: 0.16 },
];

export default function AiWorkflowIllustration({ className = "" }) {
  const rootRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const flowGradId = `ai-flow-${uid}`;
  const coreGradId = `ai-core-${uid}`;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
        });

        tl.fromTo(
          ".ai-node-enter",
          { opacity: 0, scale: 0.9 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.45,
            stagger: 0.08,
            transformOrigin: "center",
          },
          0
        )
          .fromTo(
            ".ai-stroke-draw",
            { strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              duration: 0.9,
              stagger: 0.12,
              ease: "power2.inOut",
            },
            0.15
          )
          .fromTo(
            ".ai-output-enter",
            { opacity: 0, x: -8 },
            {
              opacity: 1,
              x: 0,
              duration: 0.4,
              stagger: 0.08,
            },
            0.55
          );
      });
    },
    { scope: rootRef }
  );

  return (
    <motion.div
      ref={rootRef}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
      transition={{ type: "spring", stiffness: 360, damping: 26 }}
      className={`w-full max-w-2xl mx-auto rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-[#0a0e17]/95 p-4 sm:p-6 shadow-lg transition-colors ${className}`}
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            AI Workflow Pipeline
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hover to boost neural routing signal
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-[#a3e635]/20 text-slate-900 dark:text-[#bef264] border border-[#84cc16]/40">
          <span
            className={`w-1.5 h-1.5 rounded-full bg-[#65a30d] dark:bg-[#a3e635] ${
              prefersReducedMotion ? "" : "animate-pulse"
            }`}
          />
          {isHovered ? "Boosted" : "Active"}
        </span>
      </div>

      <svg
        viewBox="0 0 640 300"
        role="img"
        aria-label="AI-powered workflow diagram connecting input prompt to AI core and validation, orchestration, and execution nodes"
        className="w-full h-auto block select-none"
      >
        <defs>
          {/* Animated gradient along workflow paths */}
          <linearGradient
            id={flowGradId}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#4338ca" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#a3e635" stopOpacity="1" />
            <stop offset="100%" stopColor="#4338ca" stopOpacity="0.4" />
            {!prefersReducedMotion && (
              <animateTransform
                attributeName="gradientTransform"
                type="translate"
                from="-260 0"
                to="260 0"
                dur={isHovered ? "1.3s" : "2.6s"}
                repeatCount="indefinite"
              />
            )}
          </linearGradient>

          {/* Subtle core radial gradient */}
          <radialGradient id={coreGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#a3e635" stopOpacity="0.35" />
            <stop offset="65%" stopColor="#4338ca" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#4338ca" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle guide grid dots */}
        <g opacity="0.16" className="text-slate-400 dark:text-slate-600">
          {[80, 160, 240, 320, 400, 480, 560].map((x) =>
            [60, 150, 240].map((y) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="1.2" fill="currentColor" />
            ))
          )}
        </g>

        {/* Connecting Paths (stroke-drawing via pathLength=1) */}
        <g fill="none" strokeLinecap="round">
          {/* Input -> AI Core */}
          <path
            d="M 136 150 C 190 150, 210 150, 264 150"
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
            strokeWidth="2.5"
          />
          <path
            d="M 136 150 C 190 150, 210 150, 264 150"
            stroke={`url(#${flowGradId})`}
            strokeWidth={isHovered ? "3.2" : "2.5"}
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset="0"
            className="ai-stroke-draw transition-[stroke-width] duration-200"
          />

          {/* AI Core -> 3 Output Nodes */}
          {OUTPUT_NODES.map((node) => {
            const d = `M 366 150 C 425 150, 430 ${node.cy}, 484 ${node.cy}`;
            return (
              <g key={node.id}>
                <path
                  d={d}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeWidth="2"
                />
                <path
                  d={d}
                  stroke={`url(#${flowGradId})`}
                  strokeWidth={isHovered ? "2.8" : "2.2"}
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset="0"
                  className="ai-stroke-draw transition-[stroke-width] duration-200"
                />
              </g>
            );
          })}
        </g>

        {/* Left Node: Input Signal */}
        <g className="ai-node-enter">
          <rect
            x="24"
            y="118"
            width="112"
            height="64"
            rx="16"
            className="fill-slate-50 dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700"
            strokeWidth="1.5"
          />
          <circle cx="48" cy="150" r="8" fill="#4338ca" opacity="0.2" />
          <circle cx="48" cy="150" r="3.5" fill="#4338ca" />
          <text
            x="64"
            y="146"
            className="fill-slate-900 dark:fill-white text-[12px] font-semibold"
          >
            Input
          </text>
          <text
            x="64"
            y="163"
            className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
          >
            Context
          </text>
        </g>

        {/* Center Node: AI Core (Interactive hover scale) */}
        <motion.g
          className="ai-node-enter"
          animate={
            prefersReducedMotion
              ? undefined
              : { scale: isHovered ? 1.07 : 1 }
          }
          transition={{ type: "spring", stiffness: 380, damping: 22 }}
          style={{ transformOrigin: "315px 150px" }}
        >
          <circle cx="315" cy="150" r="66" fill={`url(#${coreGradId})`} />
          <rect
            x="264"
            y="102"
            width="102"
            height="96"
            rx="24"
            className="fill-slate-950 dark:fill-[#070b14] stroke-indigo-500/60"
            strokeWidth="1.75"
          />
          {/* Minimal AI Sparkle Emblem */}
          <path
            d="M315 126 L320 140 L334 145 L320 150 L315 164 L310 150 L296 145 L310 140 Z"
            fill="#a3e635"
          />
          <text
            x="315"
            y="183"
            textAnchor="middle"
            className="fill-white text-[11px] font-mono font-semibold"
          >
            AI CORE
          </text>
        </motion.g>

        {/* Right Nodes: Output Actions */}
        {OUTPUT_NODES.map((node) => (
          <g key={node.id} className="ai-output-enter">
            <rect
              x="484"
              y={node.cy - 22}
              width="132"
              height="44"
              rx="13"
              className="fill-slate-50 dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="1.5"
            />
            <circle cx="504" cy={node.cy} r="4" fill="#a3e635" />
            <text
              x="518"
              y={node.cy + 4}
              className="fill-slate-900 dark:fill-white text-[12px] font-semibold"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </motion.div>
  );
}
