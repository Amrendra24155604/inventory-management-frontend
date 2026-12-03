import { useEffect, useId, useState } from "react";
import { Menu, PackagePlus } from "lucide-react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { motion } from "motion/react";
import Sidebar from "../Sidebar/Sidebar";
import { useTheme } from "../../context/ThemeContext.jsx";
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

  const [showSidebar, setShowSidebar] = useState(false);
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
      <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-2.5 pointer-events-none">
        <div
          className={`pointer-events-auto mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 sm:px-5 py-2 rounded-2xl border transition-all duration-300 ${isScrolled
            ? "border-slate-200/90 bg-white/85 dark:border-slate-800/90 dark:bg-[#070b14]/90 backdrop-blur-xl shadow-lg shadow-slate-950/5"
            : "border-slate-200/60 bg-white/65 dark:border-slate-800/60 dark:bg-[#070b14]/75 backdrop-blur-md shadow-xs"
            }`}
        >
          {/* Left: menu + logo */}
          <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={() => setShowSidebar(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/90 bg-white/90 text-slate-700 hover:bg-slate-100 hover:text-sky-600 active:scale-95 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label="Open sidebar"
            >
              <Menu className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </button>

            <a
              href="/#home"
              onClick={(e) => handleNavClick(e, "home")}
              className="flex items-center gap-2.5 rounded-xl pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <img
                src="/image.png"
                alt="IoT Labs"
                className="h-8 w-8 flex-shrink-0 rounded-full ring-1 ring-slate-200/80 dark:ring-slate-700/80 bg-white dark:bg-slate-900"
              />
              <span className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-50 font-display">
                IoT Labs
              </span>
            </a>
          </div>

          {/* Center nav with sliding pill (1024px+ so 768-820px tablets stay uncrowded) */}
          <nav
            aria-label="Primary sections"
            className="hidden lg:flex items-center gap-1 rounded-full border border-slate-200/70 dark:border-slate-800/80 bg-slate-100/70 dark:bg-[#0a0e17]/90 p-1"
          >
            {navItems.map((item) => {
              const isActive =
                location.pathname === "/" && activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`/#${item.id}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className={`relative px-3.5 py-1.5 text-xs lg:text-sm font-medium rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${isActive
                    ? "text-white"
                    : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    }`}
                >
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
                </a>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
            <motion.button
              type="button"
              onClick={(e) => toggleTheme(e)}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.88 }}
              transition={{ type: "spring", stiffness: 450, damping: 24 }}
              className="group relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-900 shadow-xs hover:border-slate-400 hover:shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-[#a3e635]/40 dark:bg-[#0a0e17] dark:text-[#a3e635] dark:hover:border-[#a3e635]/80 dark:shadow-[0_0_14px_rgba(163,230,53,0.16)]"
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
              <button
                type="button"
                onClick={() => navigate("/inventory")}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#a3e635] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-slate-950 shadow-xs hover:bg-[#bef264] active:scale-95 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                <PackagePlus className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                <span>Borrow</span>
              </button>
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
