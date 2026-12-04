import { useEffect, useId, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import Sidebar from "../Sidebar/Sidebar";
import { useTheme } from "../../context/ThemeContext.jsx";
import { BrandLogo } from "@/components/ui/brand-logo";
import "../../index.css";

const navItems = [
  { id: "home", label: "Home" },
  { id: "workflow", label: "Workflow" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
  { id: "more", label: "More" },
];

function Header({ user }) {
  const maskId = useId();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const darkMode = theme === "dark";
  const prefersReducedMotion = useReducedMotion();

  const [showSidebar, setShowSidebar] = useState(false);
  const [menuHovered, setMenuHovered] = useState(false);
  const [brandHovered, setBrandHovered] = useState(false);
  const [borrowHovered, setBorrowHovered] = useState(false);
  const [hoveredNav, setHoveredNav] = useState(null);
  const [brandLabel, setBrandLabel] = useState("IoT Labs");

  useEffect(() => {
    if (!brandHovered || prefersReducedMotion) {
      setBrandLabel("IoT Labs");
      return;
    }

    const target = "IoT Labs";
    const glyphs = "01X#ΔΩλ";
    let frame = 0;
    const interval = setInterval(() => {
      frame += 1;
      const revealed = Math.floor(frame / 2);
      setBrandLabel(
        target
          .split("")
          .map((ch, idx) => {
            if (ch === " ") return " ";
            if (idx < revealed) return ch;
            return glyphs[(idx + frame) % glyphs.length];
          })
          .join("")
      );
      if (revealed >= target.length) {
        clearInterval(interval);
        setBrandLabel(target);
      }
    }, 28);

    return () => clearInterval(interval);
  }, [brandHovered, prefersReducedMotion]);
  const [activeSection, setActiveSection] = useState("home");
  const [isScrolled, setIsScrolled] = useState(false);
  const isLoggedIn = !!user;

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (eOrId, maybeId) => {
    let targetId;

    if (typeof eOrId === "string") {
      targetId = eOrId;
    } else {
      eOrId.preventDefault();
      targetId = maybeId;
    }

    const scrollToTarget = () => {
      const el = document.getElementById(targetId);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `/#${targetId}`);
      setActiveSection(targetId);
    };

    if (location.pathname === "/") {
      scrollToTarget();
    } else {
      navigate(`/#${targetId}`);
      setTimeout(scrollToTarget, 150);
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 px-2 sm:px-6 pt-2.5 pointer-events-none">
        <div
          className={`pointer-events-auto mx-auto flex max-w-6xl items-center justify-between gap-1.5 sm:gap-3 px-2.5 sm:px-5 py-1.5 sm:py-2 rounded-full border transition-all duration-300 ${isScrolled
            ? "border-black bg-white/85 dark:border-slate-800/90 dark:bg-[#070b14]/90 backdrop-blur-xl shadow-lg shadow-slate-950/5"
            : "border-black bg-white/65 dark:border-slate-800/60 dark:bg-[#070b14]/75 backdrop-blur-md shadow-xs"
            }`}
        >
          {/* Left: menu + logo */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <motion.button
              type="button"
              onClick={() => setShowSidebar(true)}
              onHoverStart={() => setMenuHovered(true)}
              onHoverEnd={() => setMenuHovered(false)}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
              transition={{ type: "spring", stiffness: 450, damping: 24 }}
              className="inline-flex h-8 w-8 sm:h-9 sm:w-9 flex-shrink-0 items-center justify-center rounded-full border border-slate-200/90 bg-white/90 text-slate-700 hover:bg-slate-100 hover:text-indigo-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-[#a3e635]"
              aria-label="Open sidebar"
              aria-expanded={showSidebar}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <motion.line
                  x1="4"
                  x2="20"
                  y1="7"
                  y2="7"
                  initial={false}
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : showSidebar
                        ? { y1: 12, y2: 12, rotate: 45 }
                        : { y1: 7, y2: 7, rotate: 0, x: menuHovered ? 1 : 0 }
                  }
                  transition={{ type: "spring", stiffness: 420, damping: 26 }}
                  style={{ transformOrigin: "12px 12px" }}
                />
                <motion.line
                  x1="4"
                  x2="20"
                  y1="12"
                  y2="12"
                  initial={false}
                  animate={
                    prefersReducedMotion
                      ? { opacity: showSidebar ? 0 : 1 }
                      : showSidebar
                        ? { opacity: 0, scaleX: 0.2 }
                        : { opacity: 1, scaleX: menuHovered ? 0.72 : 1 }
                  }
                  transition={{ type: "spring", stiffness: 420, damping: 26 }}
                  style={{ transformOrigin: "12px 12px" }}
                />
                <motion.line
                  x1="4"
                  x2="20"
                  y1="17"
                  y2="17"
                  initial={false}
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : showSidebar
                        ? { y1: 12, y2: 12, rotate: -45 }
                        : { y1: 17, y2: 17, rotate: 0, x: menuHovered ? -1 : 0 }
                  }
                  transition={{ type: "spring", stiffness: 420, damping: 26 }}
                  style={{ transformOrigin: "12px 12px" }}
                />
              </svg>
            </motion.button>

            <motion.a
              href="/#home"
              onClick={(e) => handleNavClick(e, "home")}
              onHoverStart={() => setBrandHovered(true)}
              onHoverEnd={() => setBrandHovered(false)}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              className="group relative flex items-center gap-2 sm:gap-2.5 rounded-full pr-1 sm:pr-3 py-0.5 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <span className="relative inline-flex items-center justify-center flex-shrink-0">
                {!prefersReducedMotion && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: brandHovered ? 4 : 14,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="pointer-events-none absolute -inset-1 rounded-full border border-dashed border-indigo-500/45 dark:border-[#a3e635]/55 transition-colors"
                  />
                )}
                <BrandLogo
                  alt="IoT Labs"
                  className="h-7 w-7 sm:h-8 sm:w-8 ring-1 ring-slate-200/80 dark:ring-slate-700/80 transition-transform duration-300 group-hover:scale-105"
                />
              </span>

              <span className="relative flex flex-col min-w-0">
                <span className="flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base font-bold tracking-tight font-display text-slate-900 dark:text-slate-50 whitespace-nowrap">
                  <span className="inline-block sm:min-w-[4.4rem] tabular-nums">
                    <span className="text-indigo-700 dark:text-[#a3e635] transition-colors">
                      {brandLabel.slice(0, 3)}
                    </span>
                    <span>{brandLabel.slice(3)}</span>
                  </span>

                  {/* Precision SVG signal waveform (hidden on mobile to keep header compact) */}
                  <svg
                    viewBox="0 0 26 14"
                    fill="none"
                    aria-hidden="true"
                    className="hidden sm:block w-6 h-3.5 text-indigo-600 dark:text-[#a3e635] flex-shrink-0"
                  >
                    <path
                      d="M1 8 H5 L7.5 2.5 L11 11.5 L14.5 4 L17 8 H25"
                      stroke="currentColor"
                      strokeOpacity="0.22"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <motion.path
                      d="M1 8 H5 L7.5 2.5 L11 11.5 L14.5 4 L17 8 H25"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pathLength="1"
                      strokeDasharray={prefersReducedMotion ? "1" : "0.42 0.58"}
                      initial={false}
                      animate={
                        prefersReducedMotion
                          ? { strokeDashoffset: 0 }
                          : { strokeDashoffset: brandHovered ? -1 : 0 }
                      }
                      transition={
                        brandHovered && !prefersReducedMotion
                          ? { duration: 0.75, repeat: Infinity, ease: "linear" }
                          : { duration: 0.3 }
                      }
                    />
                  </svg>
                </span>

                {/* Animated circuit-trace underline */}
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    scaleX: brandHovered ? 1 : 0,
                    opacity: brandHovered ? 1 : 0,
                  }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="h-[2px] w-full origin-left rounded-full bg-gradient-to-r from-indigo-600 via-sky-400 to-[#a3e635]"
                />
              </span>
            </motion.a>
          </div>

          {/* Center nav with sliding active + hover pill (1024px+ so 768-820px tablets stay uncrowded) */}
          <nav
            aria-label="Primary sections"
            onMouseLeave={() => setHoveredNav(null)}
            className="hidden lg:flex items-center gap-1 rounded-full border border-slate-200/70 dark:border-slate-800/80 bg-slate-100/70 dark:bg-[#0a0e17]/90 p-1"
          >
            {navItems.map((item) => {
              const isActive =
                location.pathname === "/" && activeSection === item.id;
              const isHovered = hoveredNav === item.id;
              return (
                <motion.a
                  key={item.id}
                  href={`/#${item.id}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                  onMouseEnter={() => setHoveredNav(item.id)}
                  whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 450, damping: 28 }}
                  className={`relative px-3.5 py-1.5 text-xs lg:text-sm font-medium rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:focus-visible:ring-[#a3e635] ${
                    isActive
                      ? "text-white"
                      : "text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  {isHovered && !isActive && (
                    <motion.span
                      layoutId="header-nav-hover"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.01 }
                          : { type: "spring", stiffness: 460, damping: 34 }
                      }
                      className="absolute inset-0 rounded-full bg-slate-200/85 dark:bg-slate-800/85"
                    />
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="header-nav-pill"
                      transition={{
                        type: "spring",
                        stiffness: 480,
                        damping: 36,
                      }}
                      className="absolute inset-0 rounded-full bg-slate-950 dark:bg-indigo-600"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </motion.a>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
            <motion.button
              type="button"
              onClick={(e) => toggleTheme(e)}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.88 }}
              transition={{ type: "spring", stiffness: 450, damping: 24 }}
              className="group relative inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-900 shadow-xs hover:border-slate-400 hover:shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-[#a3e635]/40 dark:bg-[#0a0e17] dark:text-[#a3e635] dark:hover:border-[#a3e635]/80 dark:shadow-[0_0_14px_rgba(163,230,53,0.16)]"
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              <span
                className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-slate-950/[0.04] dark:bg-[#a3e635]/10"
                aria-hidden="true"
              />

              <motion.svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="relative z-10 w-[18px] h-[18px]"
                initial={false}
                animate={{ rotate: darkMode ? 90 : 0 }}
                transition={{ type: "spring", stiffness: 240, damping: 18 }}
                aria-hidden="true"
              >
                <mask id={maskId}>
                  <rect x="0" y="0" width="100%" height="100%" fill="white" />
                  <motion.circle
                    r="8"
                    fill="black"
                    initial={false}
                    animate={{
                      cx: darkMode ? 32 : 16.5,
                      cy: darkMode ? -4 : 7.5,
                    }}
                    transition={{ type: "spring", stiffness: 280, damping: 22 }}
                  />
                </mask>

                <motion.circle
                  cx="12"
                  cy="12"
                  fill="currentColor"
                  stroke="none"
                  mask={`url(#${maskId})`}
                  initial={false}
                  animate={{ r: darkMode ? 4.75 : 8 }}
                  transition={{ type: "spring", stiffness: 280, damping: 20 }}
                />

                <motion.circle
                  cx="18.5"
                  cy="5.5"
                  r="1.15"
                  fill="currentColor"
                  stroke="none"
                  initial={false}
                  animate={{
                    scale: darkMode ? 0 : 1,
                    opacity: darkMode ? 0 : 1,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 360,
                    damping: 20,
                    delay: darkMode ? 0 : 0.08,
                  }}
                  style={{ transformOrigin: "18.5px 5.5px" }}
                />

                {[
                  [12, 1.5, 12, 3.6],
                  [19.42, 4.58, 17.94, 6.06],
                  [22.5, 12, 20.4, 12],
                  [19.42, 19.42, 17.94, 17.94],
                  [12, 22.5, 12, 20.4],
                  [4.58, 19.42, 6.06, 17.94],
                  [1.5, 12, 3.6, 12],
                  [4.58, 4.58, 6.06, 6.06],
                ].map(([x1, y1, x2, y2], idx) => (
                  <motion.line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="currentColor"
                    initial={false}
                    animate={{
                      opacity: darkMode ? 1 : 0,
                      scale: darkMode ? 1 : 0.3,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 360,
                      damping: 22,
                      delay: darkMode ? idx * 0.022 : 0,
                    }}
                    style={{ transformOrigin: "12px 12px" }}
                  />
                ))}
              </motion.svg>
            </motion.button>

            {isLoggedIn ? (
              <motion.button
                type="button"
                onClick={() => navigate("/inventory")}
                onHoverStart={() => setBorrowHovered(true)}
                onHoverEnd={() => setBorrowHovered(false)}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-[#a3e635] px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-bold text-slate-950 shadow-xs hover:bg-[#bef264] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                <motion.svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4"
                  aria-hidden="true"
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : borrowHovered
                        ? { y: -1.5, rotate: -6, scale: 1.08 }
                        : { y: 0, rotate: 0, scale: 1 }
                  }
                  transition={{ type: "spring", stiffness: 380, damping: 20 }}
                >
                  <path d="M16 16h6" />
                  <motion.path
                    d="M19 13v6"
                    initial={false}
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { rotate: borrowHovered ? 90 : 0 }
                    }
                    transition={{ type: "spring", stiffness: 380, damping: 20 }}
                    style={{ transformOrigin: "19px 16px" }}
                  />
                  <path d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14" />
                  <path d="m7.5 4.27 9 5.15" />
                  <polyline points="3.29 7 12 12 20.71 7" />
                  <line x1="12" y1="22" x2="12" y2="12" />
                </motion.svg>
                <span>Borrow</span>
              </motion.button>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-full bg-[#a3e635] px-4 py-2 text-xs sm:text-sm font-bold text-slate-950 shadow-xs hover:bg-[#bef264] active:scale-95 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                Log in
              </Link>
            )}
          </div>
        </div>
      </header>

      <Sidebar
        isOpen={showSidebar}
        onClose={() => setShowSidebar(false)}
        user={user}
        activeSection={activeSection}
        onNavClick={(id) => handleNavClick(id)}
      />
    </>
  );
}

export default Header;
