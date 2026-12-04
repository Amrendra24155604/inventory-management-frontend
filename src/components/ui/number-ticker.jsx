import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion, useSpring } from "motion/react";

/**
 * Smooth animated numeric counter with tabular numerals and reduced-motion support.
 */
export function NumberTicker({ value = 0, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-20px" });
  const prefersReducedMotion = useReducedMotion();
  const target = Number.isFinite(Number(value)) ? Number(value) : 0;
  const [display, setDisplay] = useState(prefersReducedMotion ? target : 0);

  const spring = useSpring(0, { stiffness: 120, damping: 22, mass: 0.8 });

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplay(target);
      return;
    }
    if (inView) {
      spring.set(target);
    }
  }, [inView, target, prefersReducedMotion, spring]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    return spring.on("change", (latest) => {
      setDisplay(Math.round(latest));
    });
  }, [spring, prefersReducedMotion]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display.toLocaleString()}
    </span>
  );
}
