import { useRef } from "react";
import {
  motion as Motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Lightweight Aceternity-inspired 3D perspective tilt wrapper adapted to the 60-30-10 palette.
 * Disables 3D tilt when prefers-reduced-motion is enabled.
 */
export function TiltCard({
  children,
  className = "",
  maxTilt = 6,
}) {
  const cardRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const isTouchDevice =
    typeof window !== "undefined" &&
    window.matchMedia?.("(hover: none)").matches;

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 260, damping: 24, mass: 0.6 };
  const rotateX = useSpring(
    useTransform(mouseY, [-0.5, 0.5], [maxTilt, -maxTilt]),
    springConfig
  );
  const rotateY = useSpring(
    useTransform(mouseX, [-0.5, 0.5], [-maxTilt, maxTilt]),
    springConfig
  );

  const handleMouseMove = (e) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  if (prefersReducedMotion || isTouchDevice) {
    return <div className={cn("h-full", className)}>{children}</div>;
  }

  return (
    <div style={{ perspective: 900 }} className="h-full">
      <Motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className={cn("h-full will-change-transform", className)}
      >
        {children}
      </Motion.div>
    </div>
  );
}
