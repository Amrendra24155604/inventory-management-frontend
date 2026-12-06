import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AnimatePresence, motion as Motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  Check,
  Home,
  Info,
  Layers,
  LogOut,
  Mail,
  ShieldAlert,
  User,
  UserCircle,
  X,
} from "lucide-react";
import { clearAuthData, authenticatedFetch } from "../../utils/auth.js";
import { TiltCard } from "@/components/ui/tilt-card";

const NAV_SECTION_ITEMS = [
  { id: "home", label: "Home", icon: Home },
  { id: "workflow", label: "Workflow", icon: Layers },
  { id: "about", label: "About", icon: Info },
  { id: "contact", label: "Contact", icon: Mail },
];

const listVariants = {
  closed: {
    opacity: 1,
    transition: { duration: 0.12 },
  },
  open: {
    opacity: 1,
    transition: {
      staggerChildren: 0.025,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  closed: {
    opacity: 0,
    x: 10,
    transition: { duration: 0.15, ease: [0.4, 0, 1, 1] },
  },
  open: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] },
  },
};

function Sidebar({ isOpen, onClose, user, activeSection, onNavClick }) {
  const API_PORT = import.meta.env.VITE_API_PORT;
  const navigate = useNavigate();
  const drawerRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;

    const preventBackgroundScroll = (e) => {
      if (drawerRef.current && drawerRef.current.contains(e.target)) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
    };

    const preventKeyScroll = (e) => {
      const keys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Space", " "];
      if (!keys.includes(e.key)) return;
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      e.preventDefault();
    };

    window.addEventListener("wheel", preventBackgroundScroll, {
      passive: false,
      capture: true,
    });
    window.addEventListener("touchmove", preventBackgroundScroll, {
      passive: false,
      capture: true,
    });
    window.addEventListener("keydown", preventKeyScroll);

    return () => {
      window.removeEventListener("wheel", preventBackgroundScroll, {
        capture: true,
      });
      window.removeEventListener("touchmove", preventBackgroundScroll, {
        capture: true,
      });
      window.removeEventListener("keydown", preventKeyScroll);
    };
  }, [isOpen]);

  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [leaveMessage, setLeaveMessage] = useState("");
  const [adminRequestMessage, setAdminRequestMessage] = useState("");
  const [adminRequests, setAdminRequests] = useState([]);

  useEffect(() => {
    const fetchAdminRequests = async () => {
      if (user?.role === "admin" || user?.isAdmin) {
        try {
          const res = await authenticatedFetch(
            `${API_PORT}/api/v1/auth/admin/requests`,
            { method: "GET" }
          );
          if (res.ok) {
            const data = await res.json();
            setAdminRequests(data.requests || []);
          }
        } catch (err) {
          console.error("Error fetching admin requests:", err);
        }
      }
    };
    fetchAdminRequests();
  }, [user, API_PORT]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setShowLeaveConfirm(false);
        setShowLogoutConfirm(false);
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const handleLogout = async () => {
    try {
      await authenticatedFetch(`${API_PORT}/api/v1/auth/logout`, {
        method: "POST",
      });
    } catch (err) {
      console.error("Error during logout:", err);
    } finally {
      clearAuthData();
      window.location.href = "/login";
    }
  };

  const handleAdminRequest = async () => {
    try {
      const res = await authenticatedFetch(
        `${API_PORT}/api/v1/auth/request-admin`,
        { method: "POST" }
      );
      const data = await res.json();
      const msg = data.message || "Request sent.";
      setAdminRequestMessage(msg);
      toast.success(msg);
      setTimeout(() => setAdminRequestMessage(""), 2500);
    } catch (err) {
      console.error("Request failed:", err);
    }
  };

  const handleLeaveAdmin = async () => {
    try {
      const res = await authenticatedFetch(
        `${API_PORT}/api/v1/auth/leave-admin`,
        { method: "POST" }
      );
      const data = await res.json();
      if (res.ok) {
        const msg = data.message || "You have left the admin role.";
        setLeaveMessage(msg);
        toast.success(msg);
        setShowLeaveConfirm(false);
        setTimeout(() => {
          window.location.href = "/";
        }, 1600);
      } else {
        toast.error(data.message || "Failed to leave admin role.");
      }
    } catch (err) {
      console.error("Error leaving admin post:", err);
    }
  };

  const avatarSrc = user
    ? user.avatarUrl ||
    user.photoUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      user.username?.charAt(0) || "U"
    )}&background=312e81&color=fff`
    : null;

  const linkBase =
    "relative flex items-center gap-2.5 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-sm font-medium transition-colors w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:focus-visible:ring-[#a3e635]";
  const linkInactive =
    "text-slate-600 hover:text-slate-950 hover:bg-slate-100/90 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/70";

  const sectionBtnClass = (id) =>
    `${linkBase} ${activeSection === id
      ? "text-indigo-900 dark:text-slate-950 font-semibold"
      : linkInactive
    }`;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <Motion.div
            key="sidebar-backdrop"
            className="fixed inset-0 z-[60] bg-slate-950/50 touch-none"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => {
              setShowLeaveConfirm(false);
              setShowLogoutConfirm(false);
              onClose();
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <Motion.aside
            ref={drawerRef}
            key="sidebar-drawer"
            aria-label="Workspace navigation drawer"
            className="fixed top-2 bottom-2 right-2 z-[70] w-[calc(100vw-1rem)] max-w-[19.5rem] sm:max-w-[20.5rem] rounded-3xl bg-white dark:bg-[#070b14] border border-indigo-950/15 dark:border-slate-800/90 shadow-xl shadow-slate-950/20 flex flex-col overflow-hidden will-change-transform"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { x: "104%", opacity: 0.9 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : {
                  x: 0,
                  opacity: 1,
                  transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
                }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.01 } }
                : {
                  x: "104%",
                  opacity: 0.85,
                  transition: { duration: 0.24, ease: [0.4, 0, 0.2, 1] },
                }
            }
          >

            {/* Header */}
            <div className="relative z-10 flex items-center justify-between px-5 py-4 border-b border-slate-200/80 dark:border-slate-800/80">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#a3e635] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-600 dark:bg-[#a3e635]" />
                </span>
                <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-50 font-display">
                  Workspace Menu
                </h2>
              </div>
              <Motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { rotate: 90, scale: 1.08 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                onClick={() => {
                  setShowLeaveConfirm(false);
                  setShowLogoutConfirm(false);
                  onClose();
                }}
                aria-label="Close sidebar"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </Motion.button>
            </div>

            {/* 3D Tilt Profile Card */}
            <div className="relative z-10 px-4 pt-4 pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
              <TiltCard maxTilt={8}>
                <div className="relative overflow-hidden rounded-2xl border border-indigo-950/10 dark:border-slate-800 bg-gradient-to-br from-indigo-950/[0.04] via-white to-lime-400/[0.06] dark:from-[#0e1526] dark:via-[#0a0f1c] dark:to-[#0f1722] p-3.5 shadow-sm">
                  <div className="flex items-center gap-3">
                    {avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt={user?.username || "User avatar"}
                        className="w-11 h-11 rounded-full object-cover ring-2 ring-indigo-500/40 dark:ring-[#a3e635]/60 shadow-sm flex-shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 flex-shrink-0">
                        <UserCircle className="w-7 h-7" strokeWidth={1.75} aria-hidden="true" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-50 truncate">
                          {user?.username || "Guest"}
                        </p>
                        {user?.role === "admin" && (
                          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-indigo-100 text-indigo-800 dark:bg-[#a3e635]/20 dark:text-[#a3e635]">
                            ADMIN
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {user?.email || "Not logged in"}
                      </p>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>

        {/* Staggered 3D Navigation Links */}
        <Motion.nav
          variants={prefersReducedMotion ? undefined : listVariants}
          initial="closed"
          animate="open"
          exit="closed"
          className="relative z-10 flex-1 px-3.5 sm:px-4 py-3 sm:py-4 pb-6 space-y-1 overflow-y-auto overscroll-contain"
        >
          {NAV_SECTION_ITEMS.map((navItem) => {
            const NavIcon = navItem.icon;
            const isActive = activeSection === navItem.id;
            return (
              <Motion.div
                key={navItem.id}
                variants={prefersReducedMotion ? undefined : itemVariants}
              >
                <Motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { x: 4, scale: 1.015 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 420, damping: 28 }}
                  onClick={() => {
                    onNavClick(navItem.id);
                    onClose();
                  }}
                  className={`group ${sectionBtnClass(navItem.id)}`}
                >
                  {isActive && (
                    <Motion.span
                      layoutId="sidebar-active-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-indigo-100/90 dark:bg-[#a3e635] -z-0 shadow-xs"
                    />
                  )}
                  <span
                    className={`relative z-10 inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                      isActive
                        ? "bg-indigo-600 text-white dark:bg-slate-950 dark:text-[#a3e635]"
                        : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 group-hover:bg-indigo-600/10 group-hover:text-indigo-700 dark:group-hover:bg-[#a3e635]/15 dark:group-hover:text-[#a3e635]"
                    }`}
                  >
                    <NavIcon
                      className="w-3.5 h-3.5 flex-shrink-0"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="relative z-10">{navItem.label}</span>
                  <span
                    aria-hidden="true"
                    className={`relative z-10 ml-auto text-xs transition-all duration-200 ${
                      isActive
                        ? "opacity-90 translate-x-0"
                        : "opacity-0 -translate-x-1 group-hover:opacity-70 group-hover:translate-x-0"
                    }`}
                  >
                    →
                  </span>
                </Motion.button>
              </Motion.div>
            );
          })}

          {/* Account & Role Actions */}
          <div className="mt-5 border-t border-slate-200/80 dark:border-slate-800/80 pt-5 space-y-1.5">
            <Motion.div variants={prefersReducedMotion ? undefined : itemVariants}>
              <Motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { x: 4, scale: 1.015 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
                onClick={() => {
                  navigate("/profile");
                  onClose();
                }}
                className={sectionBtnClass("profile")}
              >
                <User className="relative z-10 w-4 h-4 flex-shrink-0" strokeWidth={1.9} aria-hidden="true" />
                <span className="relative z-10">Profile</span>
              </Motion.button>
            </Motion.div>

                {user?.role === "admin" ? (
                  <>
                    <Motion.div variants={prefersReducedMotion ? undefined : itemVariants}>
                      <Motion.button
                        type="button"
                        whileHover={prefersReducedMotion ? undefined : { x: 4, scale: 1.015 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                        transition={{ type: "spring", stiffness: 420, damping: 28 }}
                        onClick={() => {
                          navigate("/admin/requests");
                          onClose();
                        }}
                        className={sectionBtnClass("admin-requests")}
                      >
                        <ShieldAlert className="relative z-10 w-4 h-4 flex-shrink-0" strokeWidth={1.9} aria-hidden="true" />
                        <span className="relative z-10">View Admin Requests</span>
                        {adminRequests.length > 0 && (
                          <span className="relative z-10 ml-auto px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#a3e635] text-slate-950 tabular-nums">
                            {adminRequests.length}
                          </span>
                        )}
                      </Motion.button>
                    </Motion.div>

                    {adminRequests.length > 0 && (
                      <ul className="space-y-2 py-2 text-xs">
                        {adminRequests.map((req) => {
                          const reqId = req._id || req.id;
                          return (
                            <li
                              key={reqId}
                              className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0b101b] border border-slate-200/80 dark:border-slate-800 flex flex-col gap-2"
                            >
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                                  {req.username}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                  {req.email}
                                </p>
                              </div>
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await authenticatedFetch(
                                        `${API_PORT}/api/v1/auth/admin/handle-request`,
                                        {
                                          method: "POST",
                                          headers: { "Content-Type": "application/json" },
                                          body: JSON.stringify({
                                            targetUserId: reqId,
                                            action: "accept",
                                          }),
                                        }
                                      );
                                      setAdminRequests((prev) =>
                                        prev.filter((r) => (r._id || r.id) !== reqId)
                                      );
                                    } catch (err) {
                                      console.error("Approve failed:", err);
                                    }
                                  }}
                                  className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950 dark:bg-[#a3e635] text-white dark:text-slate-950 font-semibold hover:opacity-90 transition-opacity"
                                >
                                  <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await authenticatedFetch(
                                        `${API_PORT}/api/v1/auth/admin/handle-request`,
                                        {
                                          method: "POST",
                                          headers: { "Content-Type": "application/json" },
                                          body: JSON.stringify({
                                            targetUserId: reqId,
                                            action: "decline",
                                          }),
                                        }
                                      );
                                      setAdminRequests((prev) =>
                                        prev.filter((r) => (r._id || r.id) !== reqId)
                                      );
                                    } catch (err) {
                                      console.error("Reject failed:", err);
                                    }
                                  }}
                                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25 font-semibold transition-colors"
                                >
                                  Reject
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}

                    <Motion.div variants={prefersReducedMotion ? undefined : itemVariants}>
                      <Motion.button
                        type="button"
                        whileHover={prefersReducedMotion ? undefined : { x: 4, scale: 1.015 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                        transition={{ type: "spring", stiffness: 420, damping: 28 }}
                        onClick={() => {
                          setShowLeaveConfirm(true);
                          onClose();
                        }}
                        className={sectionBtnClass("leave-admin")}
                      >
                        <LogOut className="relative z-10 w-4 h-4 flex-shrink-0" strokeWidth={1.9} aria-hidden="true" />
                        <span className="relative z-10">Leave Admin Role</span>
                      </Motion.button>
                    </Motion.div>
                  </>
                ) : (
                  user && (
                    <>
                      <Motion.div variants={prefersReducedMotion ? undefined : itemVariants}>
                        <Motion.button
                          type="button"
                          whileHover={prefersReducedMotion ? undefined : { x: 4, scale: 1.015 }}
                          whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                          transition={{ type: "spring", stiffness: 420, damping: 28 }}
                          onClick={() => {
                            handleAdminRequest();
                            onClose();
                          }}
                          className={sectionBtnClass("request-admin")}
                        >
                          <ShieldAlert className="relative z-10 w-4 h-4 flex-shrink-0" strokeWidth={1.9} aria-hidden="true" />
                          <span className="relative z-10">Request Admin Access</span>
                        </Motion.button>
                      </Motion.div>
                      {adminRequestMessage && (
                        <p className="mt-1.5 text-xs text-indigo-700 dark:text-[#a3e635] px-3 font-medium">
                          {adminRequestMessage}
                        </p>
                      )}
                    </>
                  )
                )}

            {user && (
              <Motion.div variants={prefersReducedMotion ? undefined : itemVariants}>
                <Motion.button
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 420, damping: 26 }}
                  onClick={() => {
                    setShowLogoutConfirm(true);
                    onClose();
                  }}
                  className="flex items-center justify-center gap-2 px-3.5 py-2.5 w-full rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-colors mt-4 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                  <span>Sign Out</span>
                </Motion.button>
              </Motion.div>
            )}
          </div>
        </Motion.nav>
          </Motion.aside>
        )}
      </AnimatePresence>

      {/* Leave Admin Confirmation Modal */}
      <AnimatePresence>
        {showLeaveConfirm && (
          <Motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
            onClick={(e) => e.target === e.currentTarget && setShowLeaveConfirm(false)}
          >
            <Motion.div
              initial={prefersReducedMotion ? false : { y: 16, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 12, opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", damping: 26, stiffness: 320 }}
              className="bg-white dark:bg-[#0b101b] rounded-3xl p-6 w-full max-w-md border border-slate-200 dark:border-slate-800 shadow-2xl"
            >
              <div className="flex items-start gap-3 mb-4">
                <div className="flex-shrink-0 w-10 h-10 bg-amber-100 dark:bg-amber-900/40 rounded-xl flex items-center justify-center mt-0.5">
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" strokeWidth={2} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-slate-50 mb-1">
                    Leave Admin Role?
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    This action will remove your admin privileges. You can request access again later.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={handleLeaveAdmin}
                  className="flex-1 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl active:scale-[0.98] transition-all"
                >
                  Yes, Leave
                </button>
                <button
                  type="button"
                  onClick={() => setShowLeaveConfirm(false)}
                  className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 font-semibold rounded-xl active:scale-[0.98] transition-all"
                >
                  Cancel
                </button>
              </div>
              {leaveMessage && (
                <p className="mt-3 px-3 py-2 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-800 dark:text-emerald-200 text-center font-medium">
                  {leaveMessage}
                </p>
              )}
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <Motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
            onClick={(e) => e.target === e.currentTarget && setShowLogoutConfirm(false)}
          >
            <Motion.div
              initial={prefersReducedMotion ? false : { y: 16, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 12, opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", damping: 26, stiffness: 320 }}
              className="bg-white dark:bg-[#0b101b] rounded-3xl p-6 w-full max-w-md border border-slate-200 dark:border-slate-800 shadow-2xl"
            >
              <div className="flex items-start gap-3 mb-4">
                <div className="flex-shrink-0 w-10 h-10 bg-rose-100 dark:bg-rose-950/60 rounded-xl flex items-center justify-center mt-0.5">
                  <LogOut className="w-5 h-5 text-rose-600 dark:text-rose-400" strokeWidth={2} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-slate-50 mb-1">
                    Sign Out?
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    You will need to log in again to access your lab workspace.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl active:scale-[0.98] transition-all"
                >
                  Sign Out
                </button>
                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 font-semibold rounded-xl active:scale-[0.98] transition-all"
                >
                  Stay
                </button>
              </div>
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Sidebar;
