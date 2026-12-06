import { motion, useReducedMotion } from "motion/react";

export function RouteTransition({ routeKey, children }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      key={routeKey}
      className="w-full"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : 0.14,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
