import { useState, useRef, useEffect, useCallback } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "../../lib/utils";
import { BorderBeam } from "@/components/ui/border-beam";

export const FloatingDock = ({ items = [], className = "" }) => {
  const mouseX = useMotionValue(Infinity);
  const mobileTimerRef = useRef(null);
  const location = useLocation();

  const isMobile = useCallback(() => {
    if (typeof window === "undefined") return false;
    return window.innerWidth < 768;
  }, []);

  const triggerMobileReset = useCallback(
    (delay = 350) => {
      if (!isMobile()) return;
      if (mobileTimerRef.current) clearTimeout(mobileTimerRef.current);
      mobileTimerRef.current = setTimeout(() => {
        mouseX.set(Infinity);
      }, delay);
    },
    [isMobile, mouseX]
  );

  useEffect(() => {
    mouseX.set(Infinity);
  }, [location.pathname, mouseX]);

  useEffect(() => {
    return () => {
      if (mobileTimerRef.current) clearTimeout(mobileTimerRef.current);
    };
  }, []);

  return (
    <div
      className={cn(
        "fixed bottom-5 left-1/2 -translate-x-1/2 z-50",
        className
      )}
    >
      <motion.div
        onMouseMove={(e) => {
          mouseX.set(e.pageX);
          triggerMobileReset(350);
        }}
        onMouseLeave={() => mouseX.set(Infinity)}
        onTouchStart={(e) => {
          if (e.touches && e.touches[0]) {
            mouseX.set(e.touches[0].pageX);
          }
        }}
        onTouchMove={(e) => {
          if (e.touches && e.touches[0]) {
            mouseX.set(e.touches[0].pageX);
          }
        }}
        onTouchEnd={() => {
          triggerMobileReset(350);
        }}
        onTouchCancel={() => {
          if (isMobile()) {
            mouseX.set(Infinity);
          }
        }}
        className="relative overflow-visible flex items-end gap-2.5 sm:gap-4 px-4 sm:px-6 py-2.5 sm:py-3 max-w-[calc(100vw-1rem)] rounded-full border border-slate-200/90 dark:border-slate-800/90 bg-white/85 dark:bg-[#0a0e17]/90 backdrop-blur-2xl text-slate-900 dark:text-slate-100 shadow-2xl shadow-slate-950/15"
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
          <BorderBeam
            size={110}
            duration={9}
            colorFrom="#312e81"
            colorTo="#a3e635"
          />
        </div>

        {items.map((item) => (
          <DockIcon
            key={item.title}
            mouseX={mouseX}
            isMobile={isMobile}
            triggerMobileReset={triggerMobileReset}
            isActive={location.pathname === item.href}
            {...item}
          />
        ))}
      </motion.div>
    </div>
  );
};

const DockIcon = ({
  mouseX,
  title,
  icon,
  href,
  prefetch,
  isMobile,
  triggerMobileReset,
  isActive,
}) => {
  const ref = useRef(null);
  const hoverTimerRef = useRef(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const smallViewport = typeof window !== "undefined" && window.innerWidth < 640;
  const size = useTransform(
    distance,
    [-160, 0, 160],
    smallViewport ? [40, 48, 40] : [42, 74, 42]
  );
  const iconSize = useTransform(
    distance,
    [-160, 0, 160],
    smallViewport ? [18, 22, 18] : [20, 34, 20]
  );

  const animatedSize = useSpring(size, {
    mass: 0.12,
    stiffness: 260,
    damping: 20,
  });

  const animatedIconSize = useSpring(iconSize, {
    mass: 0.12,
    stiffness: 260,
    damping: 20,
  });

  const [hovered, setHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    prefetch?.();
    setHovered(true);
    if (isMobile && isMobile()) {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = setTimeout(() => {
        setHovered(false);
      }, 350);
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
  };

  const handleClick = () => {
    if (isMobile && isMobile()) {
      triggerMobileReset(300);
      setHovered(false);
    }
  };

  return (
    <Link
      to={href}
      onClick={handleClick}
      onFocus={() => prefetch?.()}
      onTouchStart={() => prefetch?.()}
      aria-label={title}
      className="relative z-10 flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:focus-visible:ring-[#a3e635] rounded-full"
    >
      <motion.div
        ref={ref}
        style={{ width: animatedSize, height: animatedSize }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.88 }}
        transition={{ type: "spring", stiffness: 450, damping: 24 }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={cn(
          "relative flex items-center justify-center rounded-full border transition-colors duration-150 shadow-xs",
          isActive
            ? "bg-[#a3e635] text-slate-950 border-[#84cc16] shadow-sm shadow-lime-400/25"
            : "bg-slate-100/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-slate-700/80 hover:border-indigo-500/50 hover:text-indigo-700 dark:hover:text-[#bef264]"
        )}
      >
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, y: 6, x: "-50%" }}
              animate={{ opacity: 1, y: 0, x: "-50%" }}
              exit={{ opacity: 0, y: 3, x: "-50%" }}
              transition={{ duration: 0.1 }}
              className="absolute -top-9 left-1/2 whitespace-nowrap px-2.5 py-1 text-[11px] font-mono font-medium rounded-lg bg-slate-900 dark:bg-slate-950 text-white border border-slate-700/80 shadow-lg pointer-events-none"
            >
              {title}
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div
          style={{ width: animatedIconSize, height: animatedIconSize }}
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  y: hovered ? -2 : 0,
                  rotate: hovered ? -8 : 0,
                  scale: hovered ? 1.08 : isActive ? 1.04 : 1,
                }
          }
          transition={{ type: "spring", stiffness: 380, damping: 22 }}
          className="flex items-center justify-center"
        >
          {icon}
        </motion.div>
      </motion.div>

      {isActive && (
        <motion.span
          layoutId="dock-active-dot"
          transition={{ type: "spring", stiffness: 500, damping: 35 }}
          className="mt-1 h-1 w-4 rounded-full bg-[#84cc16] dark:bg-[#a3e635]"
        />
      )}
    </Link>
  );
};
