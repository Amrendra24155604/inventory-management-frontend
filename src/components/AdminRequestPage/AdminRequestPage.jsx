import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { CheckCircle2, XCircle, RefreshCw, AlertCircle } from "lucide-react";
import { authenticatedFetch } from "../../utils/auth.js";
import { MagicCard } from "@/components/ui/magic-card";
import { BlurFade } from "@/components/ui/blur-fade";

export default function ViewAdminRequests() {
  const API_PORT = import.meta.env.VITE_API_PORT;
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [actioningId, setActioningId] = useState(null);

  const fetchRequests = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await authenticatedFetch(`${API_PORT}/api/v1/auth/admin/requests`);
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setRequests(data.requests || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load admin requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (targetUserId, action) => {
    setActioningId(targetUserId);
    try {
      const res = await authenticatedFetch(`${API_PORT}/api/v1/auth/admin/handle-request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ targetUserId, action }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);

      toast.success(
        `Request ${action === "accept" ? "accepted" : "declined"} successfully.`
      );
      fetchRequests();
    } catch (err) {
      console.error(err);
      toast.error("Failed to process request.");
    } finally {
      setActioningId(null);
    }
  };

  return (
    <main className="min-h-screen bg-transparent text-slate-900 dark:text-slate-100 px-4 pt-8 pb-28 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <BlurFade
          delay={0.04}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
        >
          <div>
            <h1 className="type-page-title font-bold text-slate-900 dark:text-white font-display">
              Admin Access Requests
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Approve or decline coordinator role elevation requests from IoT Labs members.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchRequests}
            disabled={loading}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin text-sky-500" : ""}`}
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </BlurFade>

        {error && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/90 dark:bg-rose-950/50 p-4 text-xs sm:text-sm text-rose-800 dark:text-rose-200"
          >
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={2} aria-hidden="true" />
              {error}
            </span>
            <button
              type="button"
              onClick={fetchRequests}
              className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-500 dark:text-slate-400">
            <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin mb-3" />
            <span className="text-xs sm:text-sm">Loading requests...</span>
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/75 dark:bg-slate-900/50 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No pending admin access requests.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            <AnimatePresence mode="popLayout">
              {requests.map((user) => (
                <motion.div
                  key={user._id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  <MagicCard
                    className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0a0e17]/95 p-6 shadow-sm"
                    gradientSize={180}
                    gradientColor="#a3e635"
                    gradientOpacity={0.12}
                    gradientFrom="#312e81"
                    gradientTo="#a3e635"
                  >
                    <div className="space-y-2 mb-5">
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white font-display">
                        {user.username}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        Email: <span className="font-medium">{user.email}</span>
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 tabular-nums">
                          Roll: {user.rollNumber || "N/A"}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-100 dark:bg-sky-900/50 text-sky-800 dark:text-sky-200">
                          {user.domain || "No domain"}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleAction(user._id, "accept")}
                        disabled={actioningId === user._id}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold disabled:opacity-60 transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                        <span>Accept</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAction(user._id, "decline")}
                        disabled={actioningId === user._id}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-semibold disabled:opacity-60 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                        <span>Decline</span>
                      </button>
                    </div>
                  </MagicCard>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </main>
  );
}
