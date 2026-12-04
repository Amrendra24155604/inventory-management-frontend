import { useEffect, useId, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export const AnimatedBeam = ({
  className,
  containerRef,
  fromRef,
  toRef,

  curvature = 0,
  reverse = false,

  duration = 3,
  delay = 0,

  pathColor = "#94a3b8",
  pathWidth = 2,
  pathOpacity = 0.25,

  gradientStartColor = "#a3e635",
  gradientStopColor = "#6366f1",

  repeat = Infinity,
  repeatDelay = 0,

  startXOffset = 0,
  startYOffset = 0,
  endXOffset = 0,
  endYOffset = 0,
}) => {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const prefersReducedMotion = useReducedMotion();

  const [pathD, setPathD] = useState("");
  const [dimensions, setDimensions] = useState({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    const container = containerRef?.current;
    const from = fromRef?.current;
    const to = toRef?.current;

    if (!container || !from || !to) return;

    let frame;

    const updatePath = () => {
      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        const containerRect = container.getBoundingClientRect();
        const fromRect = from.getBoundingClientRect();
        const toRect = to.getBoundingClientRect();

        const width = container.clientWidth;
        const height = container.clientHeight;

        if (!width || !height) return;

        const startX =
          fromRect.left -
          containerRect.left +
          fromRect.width / 2 +
          startXOffset;

        const startY =
          fromRect.top -
          containerRect.top +
          fromRect.height / 2 +
          startYOffset;

        const endX =
          toRect.left -
          containerRect.left +
          toRect.width / 2 +
          endXOffset;

        const endY =
          toRect.top -
          containerRect.top +
          toRect.height / 2 +
          endYOffset;

        const controlX = (startX + endX) / 2;
        const controlY = (startY + endY) / 2 - curvature;

        const d = `
          M ${startX} ${startY}
          Q ${controlX} ${controlY}
          ${endX} ${endY}
        `;

        setDimensions({ width, height });
        setPathD(d);
      });
    };

    const observer = new ResizeObserver(updatePath);

    observer.observe(container);
    observer.observe(from);
    observer.observe(to);

    window.addEventListener("resize", updatePath);
    window.addEventListener("scroll", updatePath, true);

    updatePath();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();

      window.removeEventListener("resize", updatePath);
      window.removeEventListener("scroll", updatePath, true);
    };
  }, [
    containerRef,
    fromRef,
    toRef,
    curvature,
    startXOffset,
    startYOffset,
    endXOffset,
    endYOffset,
  ]);

  if (!pathD || !dimensions.width || !dimensions.height) {
    return null;
  }

  const fromOffset = reverse ? -1 : 0.22;
  const toOffset = reverse ? 0.22 : -1;
  const cycleDuration = Math.max(0.2, duration + repeatDelay);
  const ratioStr = Math.min(0.99, Math.max(0.05, duration / cycleDuration)).toFixed(3);

  return (
    <svg
      width={dimensions.width}
      height={dimensions.height}
      viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible",
        className
      )}
    >
      <defs>
        {/* Gradient for the moving light */}
        <linearGradient
          id={`beam-gradient-${id}`}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="0%"
        >
          <stop
            offset="0%"
            stopColor={gradientStartColor}
            stopOpacity="0"
          />

          <stop
            offset="40%"
            stopColor={gradientStartColor}
            stopOpacity="1"
          />

          <stop
            offset="60%"
            stopColor={gradientStopColor}
            stopOpacity="1"
          />

          <stop
            offset="100%"
            stopColor={gradientStopColor}
            stopOpacity="0"
          />
        </linearGradient>

        {/* Glow effect */}
        <filter
          id={`beam-glow-${id}`}
          x="-100%"
          y="-100%"
          width="300%"
          height="300%"
        >
          <feGaussianBlur stdDeviation="3" result="blur" />

          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Permanent subtle connection line */}
      <path
        d={pathD}
        stroke={pathColor}
        strokeWidth={pathWidth}
        strokeOpacity={pathOpacity}
        strokeLinecap="round"
      />

      {/* Soft glow behind the moving beam */}
      {!prefersReducedMotion && (
        <path
          d={pathD}
          pathLength="1"
          stroke={`url(#beam-gradient-${id})`}
          strokeWidth={pathWidth * 2.8}
          strokeDasharray="0.22 1.4"
          strokeDashoffset={fromOffset}
          strokeLinecap="round"
          opacity={0.4}
          filter={`url(#beam-glow-${id})`}
        >
          <animate
            attributeName="stroke-dashoffset"
            values={`${fromOffset};${toOffset};${toOffset}`}
            keyTimes={`0;${ratioStr};1`}
            dur={`${cycleDuration}s`}
            begin={`${delay}s`}
            repeatCount={repeat === Infinity ? "indefinite" : repeat}
          />
        </path>
      )}

      {/* Actual moving light beam */}
      <path
        d={pathD}
        pathLength="1"
        stroke={`url(#beam-gradient-${id})`}
        strokeWidth={pathWidth * 1.6}
        strokeDasharray={prefersReducedMotion ? "1" : "0.22 1.4"}
        strokeDashoffset={prefersReducedMotion ? 0 : fromOffset}
        strokeLinecap="round"
        filter={`url(#beam-glow-${id})`}
      >
        {!prefersReducedMotion && (
          <animate
            attributeName="stroke-dashoffset"
            values={`${fromOffset};${toOffset};${toOffset}`}
            keyTimes={`0;${ratioStr};1`}
            dur={`${cycleDuration}s`}
            begin={`${delay}s`}
            repeatCount={repeat === Infinity ? "indefinite" : repeat}
          />
        )}
      </path>
    </svg>
  );
};