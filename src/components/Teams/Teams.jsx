import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Search, X, Users } from "lucide-react";
import { authenticatedFetch } from "../../utils/auth.js";
import { MagicCard } from "@/components/ui/magic-card";
import { BlurFade } from "@/components/ui/blur-fade";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import { EmptyTeamsIllustration } from "@/components/svg/ProductIllustrations";
import { NumberTicker } from "@/components/ui/number-ticker";

const domainOptions = [
  "Web Development",
  "App Development",
  "Android/Spring Boot",
  "Internet of Things(IOT)",
  "Competitive Programming",
  "Machine Learning",
  "Administration",
  "Content Writing",
  "Graphic Design / UIUX",
  "Marketing & Management",
  "Video Editing / Photography",
];

function Teams() {
  const API_PORT = import.meta.env.VITE_API_PORT;
  const [teams, setTeams] = useState(() => {
    try {
      const cached = localStorage.getItem("cachedTeams");
      return cached ? JSON.parse(cached) : {};
    } catch {
      return {};
    }
  });
  const [isLoading, setIsLoading] = useState(() => {
    try {
      const cached = localStorage.getItem("cachedTeams");
      return !cached || Object.keys(JSON.parse(cached)).length === 0;
    } catch {
      return true;
    }
  });
  const [selectedTeam, setSelectedTeam] = useState(domainOptions[0]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    authenticatedFetch(`${API_PORT}/api/v1/auth/teams`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setTeams(data.teams);
          try {
            localStorage.setItem("cachedTeams", JSON.stringify(data.teams));
          } catch {}
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [API_PORT]);

  const members = useMemo(() => {
    const list = teams[selectedTeam] || [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (m) =>
        m.name?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q) ||
        String(m.rollNumber || "")
          .toLowerCase()
          .includes(q)
    );
  }, [teams, selectedTeam, searchQuery]);

  return (
    <main className="min-h-screen bg-transparent px-4 pt-8 pb-28 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Header */}
        <BlurFade
          delay={0.04}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
        >
          <div>
            <h1 className="type-page-title font-bold text-slate-900 dark:text-white font-display">
              Lab Teams
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Browse IoT Labs members by engineering or creative domain.
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-72">
            <Search
              className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={2}
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name or roll no..."
              aria-label="Search team members"
              className="w-full pl-9 pr-9 py-2 rounded-xl text-xs sm:text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-[#a3e635] focus:border-indigo-500 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </div>
        </BlurFade>

        {/* Sliding Domain Filter Pills */}
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter by domain team"
        >
          {domainOptions.map((domain) => {
            const isActive = selectedTeam === domain;
            const count = (teams[domain] || []).length;

            return (
              <button
                key={domain}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedTeam(domain)}
                className={`relative px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:focus-visible:ring-[#a3e635] ${
                  isActive
                    ? "text-white border-transparent"
                    : "bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="teams-domain-pill"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className="absolute inset-0 rounded-full bg-slate-950 dark:bg-indigo-600 -z-0"
                  />
                )}
                <span className="relative z-10">{domain}</span>
                <span
                  className={`relative z-10 px-1.5 py-0.5 rounded-full text-[11px] font-mono tabular-nums leading-none ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Members Grid */}
        <section className="rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white/75 dark:bg-[#090d16]/90 backdrop-blur-xl p-5 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between gap-3 mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-display">
              {selectedTeam}
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              <Users className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
              <NumberTicker value={members.length} /> {members.length === 1 ? "member" : "members"}
            </span>
          </div>

          {isLoading && members.length === 0 ? (
            <CardSkeletonGrid count={4} className="sm:grid-cols-2 lg:grid-cols-4" />
          ) : members.length === 0 ? (
            <EmptyState
              illustration={<EmptyTeamsIllustration className="w-40 h-32" />}
              title={searchQuery ? "No matching members" : "No members yet"}
              description={
                searchQuery
                  ? `No members in ${selectedTeam} match "${searchQuery}".`
                  : "No members have completed their profile in this team yet."
              }
              action={
                searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="px-4 py-2 rounded-full text-xs font-semibold bg-slate-950 dark:bg-[#a3e635] text-white dark:text-slate-950 hover:opacity-90 transition-opacity"
                  >
                    Clear search
                  </button>
                ) : null
              }
              className="border-0 bg-transparent dark:bg-transparent shadow-none py-8"
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <AnimatePresence mode="popLayout">
                {members.map((member) => (
                  <motion.div
                    key={member.rollNumber}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link
                      to={`/profile/${member.rollNumber}`}
                      className="block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:focus-visible:ring-[#a3e635]"
                    >
                      <MagicCard
                        className="h-full rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950/60 p-5 shadow-xs hover:border-indigo-500/40 transition-colors"
                        gradientSize={180}
                        gradientColor="#a3e635"
                        gradientOpacity={0.12}
                        gradientFrom="#312e81"
                        gradientTo="#a3e635"
                      >
                        <div className="flex items-center sm:flex-col sm:text-center gap-4">
                          <div className="relative flex-shrink-0 w-14 h-14 sm:w-20 sm:h-20">
                            <img
                              src={
                                member.avatarUrl ||
                                member.photoUrl ||
                                `https://ui-avatars.com/api/?name=${
                                  member.username?.charAt(0) || "U"
                                }&background=312e81&color=fff`
                              }
                              alt={member.name || "Member avatar"}
                              className="w-full h-full rounded-full object-cover border-2 border-indigo-500/50 dark:border-[#a3e635]/50"
                            />
                            {member.role === "admin" && (
                              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 text-[10px] font-mono font-semibold bg-indigo-600 dark:bg-[#a3e635] text-white dark:text-slate-950 rounded-full shadow-xs">
                                Admin
                              </span>
                            )}
                          </div>

                          <div className="flex-1 min-w-0 text-left sm:text-center">
                            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 truncate">
                              {member.name}
                            </h3>
                            <p className="text-xs text-slate-600 dark:text-slate-400 truncate mt-0.5">
                              {member.email}
                            </p>
                            <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                              Roll {member.rollNumber}
                            </p>
                          </div>
                        </div>
                      </MagicCard>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default Teams;
