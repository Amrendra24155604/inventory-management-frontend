import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, AlertCircle, X } from "lucide-react";
import { authenticatedFetch } from "../../utils/auth.js";
import { MagicCard } from "@/components/ui/magic-card";
import { BorderBeam } from "@/components/ui/border-beam";
import { BlurFade } from "@/components/ui/blur-fade";

function MemberProfile() {
  const API_PORT = import.meta.env.VITE_API_PORT;
  const { rollNumber } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await authenticatedFetch(
          `${API_PORT}/api/v1/auth/profile/${rollNumber}`
        );
        const data = await res.json();

        if (res.ok && data.success) {
          setUser(data.user);
        } else {
          setError(data.message || "Failed to load profile");
        }
      } catch {
        setError("Something went wrong while fetching profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [API_PORT, rollNumber]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen]);

  if (loading) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 p-8 text-center space-y-4 animate-pulse">
          <div className="w-24 h-24 rounded-full bg-slate-200 dark:bg-slate-800 mx-auto" />
          <div className="h-5 w-40 bg-slate-200 dark:bg-slate-800 rounded mx-auto" />
          <div className="h-4 w-56 bg-slate-200 dark:bg-slate-800 rounded mx-auto" />
        </div>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-rose-200 dark:border-rose-800/70 bg-white/85 dark:bg-slate-900/75 p-8 text-center space-y-4">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" strokeWidth={1.85} aria-hidden="true" />
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            {error || "No profile found"}
          </p>
          <Link
            to="/teams"
            className="inline-flex items-center gap-2 rounded-full bg-[#a3e635] px-5 py-2 text-xs sm:text-sm font-bold text-slate-950 hover:bg-[#bef264] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
            <span>Back to teams</span>
          </Link>
        </div>
      </main>
    );
  }

  const avatarUrl =
    user.photoUrl ||
    user.avatarUrl ||
    `https://ui-avatars.com/api/?name=${
      user.username?.charAt(0) || "U"
    }&background=0ea5e9&color=fff`;

  return (
    <main className="min-h-screen bg-transparent px-4 pt-8 pb-28 sm:px-6 lg:px-8">
      <div className="w-full max-w-xl mx-auto space-y-6">
        <Link
          to="/teams"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-[#a3e635] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
          <span>Back to teams</span>
        </Link>

        <BlurFade delay={0.05}>
          <MagicCard
            className="relative overflow-hidden rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0a0e17]/95 p-7 sm:p-9 text-center shadow-lg"
            gradientSize={220}
            gradientColor="#a3e635"
            gradientOpacity={0.14}
            gradientFrom="#312e81"
            gradientTo="#a3e635"
          >
            {user.role === "admin" && (
              <BorderBeam
                size={120}
                duration={8}
                colorFrom="#312e81"
                colorTo="#a3e635"
              />
            )}

            {user.role === "admin" && (
              <span className="inline-block mb-4 px-3 py-1 rounded-full bg-slate-950 dark:bg-indigo-600 text-xs font-mono font-semibold text-white">
                Admin
              </span>
            )}

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              aria-label="Enlarge member avatar"
              className="block w-24 h-24 sm:w-28 sm:h-28 rounded-full mx-auto mb-4 border-2 border-indigo-500/60 dark:border-[#a3e635]/60 overflow-hidden cursor-zoom-in transition-transform hover:scale-105 shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:focus-visible:ring-[#a3e635]"
            >
              <img
                src={avatarUrl}
                alt={user.name || "Member avatar"}
                className="w-full h-full object-cover"
              />
            </button>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 font-display">
              {user.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 break-words mt-1">
              {user.email}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 text-left">
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Roll number
                </p>
                <p className="text-sm font-bold font-mono text-slate-900 dark:text-slate-50 mt-0.5 tabular-nums">
                  {user.rollNumber}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Domain
                </p>
                <p className="text-sm font-bold text-indigo-700 dark:text-[#a3e635] mt-0.5">
                  {user.domain}
                </p>
              </div>
            </div>
          </MagicCard>
        </BlurFade>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setIsModalOpen(false)}
          >
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close enlarged avatar"
                className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-slate-900 text-white border border-slate-700 flex items-center justify-center hover:bg-slate-800"
              >
                <X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
              </button>
              <motion.img
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                src={avatarUrl}
                alt="Enlarged Avatar"
                className="w-60 h-60 sm:w-72 sm:h-72 rounded-full shadow-2xl border-4 border-sky-400 object-cover"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default MemberProfile;
