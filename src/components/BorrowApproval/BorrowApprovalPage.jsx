import { useEffect, useState, useRef, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Clock,
  CheckCircle2,
  XCircle,
  PauseCircle,
  History,
  ArrowLeftRight,
  AlertTriangle,
  Check,
  X,
  Pause,
  PackageOpen,
  Trash2,
  RefreshCw,
  Search,
  AlertCircle,
} from "lucide-react";
import { authenticatedFetch } from "../../utils/auth.js";

const statusOptions = [
  "pending",
  "approved",
  "declined",
  "on-hold",
  "returned",
  "return",
  "expired",
];

const statusIcons = {
  pending: <Clock className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />,
  approved: <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />,
  declined: <XCircle className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />,
  "on-hold": <PauseCircle className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />,
  returned: <History className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />,
  return: <ArrowLeftRight className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />,
  expired: <AlertTriangle className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />,
};

const statusLabels = {
  pending: "Pending",
  approved: "Approved",
  declined: "Declined",
  "on-hold": "On-Hold",
  returned: "History",
  return: "Returns",
  expired: "Expired",
};

function matchesStatus(req, status) {
  if (status === "returned") {
    return (
      (req.status === "returned" || req.returnStatus === "complete") &&
      req.returnStatus !== "partial"
    );
  }
  if (status === "approved") {
    return (
      req.status === "approved" &&
      req.returnStatus !== "pending" &&
      req.returnStatus !== "complete"
    );
  }
  if (status === "return") {
    if (req.status === "returned" || req.returnStatus === "complete") {
      return false;
    }
    return req.returnStatus === "pending" || req.returnStatus === "partial";
  }
  if (status === "expired") {
    return (
      req.status === "approved" &&
      req.expiry &&
      new Date(req.expiry) < new Date()
    );
  }
  return req.status === status;
}

export default function AdminBorrowApproval() {
  const API_PORT = import.meta.env.VITE_API_PORT;

  const [requests, setRequests] = useState(() => {
    try {
      const cached = localStorage.getItem("cachedAllBorrows");
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [expiredRequests, setExpiredRequests] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', text: string }
  const [fetchError, setFetchError] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadingActions, setLoadingActions] = useState({});
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [isInitialLoading, setIsInitialLoading] = useState(() => {
    try {
      const cached = localStorage.getItem("cachedAllBorrows");
      return !cached || JSON.parse(cached).length === 0;
    } catch {
      return true;
    }
  });

  const toastTimerRef = useRef(null);

  useEffect(() => {
    fetchRequests();
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [selectedStatus]);

  const showToast = (text, type = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ text, type });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const fetchRequests = async (manual = false) => {
    if (manual) setIsRefreshing(true);
    setFetchError("");

    try {
      const endpoint =
        selectedStatus === "expired"
          ? `${API_PORT}/api/v1/auth/borrow/expired-approved`
          : `${API_PORT}/api/v1/auth/all`;

      const res = await authenticatedFetch(endpoint);
      const data = await res.json();

      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || "Failed to fetch borrow requests.");
      }

      const list = data?.data || [];
      if (selectedStatus === "expired") {
        setExpiredRequests(list);
      } else {
        setRequests(list);
        try {
          localStorage.setItem("cachedAllBorrows", JSON.stringify(list));
        } catch {}
      }
    } catch (err) {
      const msg = err?.message || "Failed to fetch borrow requests.";
      setFetchError(msg);
      showToast(msg, "error");
    } finally {
      setIsInitialLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleAction = async (id, type) => {
    const endpoints = {
      approveBorrow: `/borrow/${id}/approve`,
      approveReturn: `/${id}/return/approve`,
      returnDirect: `/borrow/${id}/return/direct`,
      decline: `/borrow/${id}/decline`,
      hold: `/borrow/${id}/hold`,
      delete: `/borrow/${id}`,
    };

    const method = type === "delete" ? "DELETE" : "PATCH";
    const endpoint = endpoints[type];
    if (!endpoint) return;

    try {
      setLoadingActions((prev) => ({ ...prev, [`${id}-${type}`]: true }));

      const res = await authenticatedFetch(`${API_PORT}/api/v1/auth${endpoint}`, {
        method,
      });
      const result = await res.json();

      if (!res.ok || result.success === false) {
        if (result.details) {
          const issues = result.details
            .map(
              (item) =>
                `${item.name}: requested ${item.requested}, available ${item.available}`
            )
            .join(" | ");
          showToast(`Insufficient stock: ${issues}`, "error");
        } else {
          showToast(result.message || `Failed to ${type}`, "error");
        }
      } else {
        setConfirmDeleteId(null);
        showToast(result.message || `${type} successful`, "success");
        fetchRequests();
      }
    } catch {
      showToast(`Error while trying to ${type}. Please try again.`, "error");
    } finally {
      setLoadingActions((prev) => {
        const next = { ...prev };
        delete next[`${id}-${type}`];
        return next;
      });
    }
  };

  const statusCounts = useMemo(() => {
    const counts = {};
    for (const status of statusOptions) {
      if (status === "expired") {
        counts[status] =
          expiredRequests.length > 0
            ? expiredRequests.length
            : requests.filter((r) => matchesStatus(r, "expired")).length;
      } else {
        counts[status] = requests.filter((r) => matchesStatus(r, status)).length;
      }
    }
    return counts;
  }, [requests, expiredRequests]);

  const filteredRequests = useMemo(() => {
    const source = selectedStatus === "expired" ? expiredRequests : requests;
    const q = searchQuery.trim().toLowerCase();

    return source.filter((req) => {
      if (!matchesStatus(req, selectedStatus)) return false;
      if (!q) return true;

      const userMatch = req.user?.name?.toLowerCase().includes(q);
      const idMatch = req._id?.toLowerCase().includes(q);
      const purposeMatch = req.purpose?.toLowerCase().includes(q);
      const itemMatch = req.items?.some((item) =>
        item.product?.name?.toLowerCase().includes(q)
      );

      return userMatch || idMatch || purposeMatch || itemMatch;
    });
  }, [requests, expiredRequests, selectedStatus, searchQuery]);

  return (
    <div className="min-h-screen bg-transparent text-slate-900 dark:text-slate-50 px-4 pt-8 pb-28 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <h1 className="type-page-title font-bold text-slate-900 dark:text-white font-display">
              Borrow Approvals
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              Review component borrow requests, manage returns, and track overdue checkouts.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchRequests(true)}
            disabled={isRefreshing}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-sky-500" : ""}`}
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>{isRefreshing ? "Refreshing..." : "Refresh"}</span>
          </button>
        </header>

        {/* Controls: Status Tabs + Search */}
        <div className="space-y-4 mb-6 sm:mb-8">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter borrow requests by status"
          >
            {statusOptions.map((status) => {
              const isActive = selectedStatus === status;
              const count = statusCounts[status] ?? 0;

              return (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setSelectedStatus(status);
                    setConfirmDeleteId(null);
                  }}
                  className={`relative px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 ${
                    isActive
                      ? "text-white border-transparent"
                      : "bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="borrow-approval-tab"
                      transition={{ type: "spring", stiffness: 450, damping: 35 }}
                      className="absolute inset-0 rounded-full bg-slate-950 dark:bg-indigo-600"
                    />
                  )}
                  <span
                    className={`relative z-10 ${
                      isActive ? "text-white" : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {statusIcons[status]}
                  </span>
                  <span className="relative z-10">{statusLabels[status]}</span>
                  <span
                    className={`relative z-10 px-1.5 py-0.5 rounded-full text-[11px] font-mono tabular-nums leading-none ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="relative max-w-md">
            <Search
              className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={2}
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by member, item, purpose, or ID..."
              aria-label="Search borrow requests"
              className="w-full pl-9 pr-9 py-2 rounded-xl text-xs sm:text-sm bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Fetch Error Banner */}
        {fetchError && (
          <div
            role="alert"
            className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-xl border border-rose-200 dark:border-rose-800/70 bg-rose-50/90 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200 text-xs sm:text-sm"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600 dark:text-rose-400" strokeWidth={2} aria-hidden="true" />
              <span>{fetchError}</span>
            </div>
            <button
              type="button"
              onClick={() => fetchRequests(true)}
              className="self-start sm:self-auto px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              Retry
            </button>
          </div>
        )}

        {/* Request List */}
        <div className="grid grid-cols-1 gap-4 sm:gap-5">
          {isInitialLoading && filteredRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-500 dark:text-slate-400">
              <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin mb-3" />
              <span className="text-xs sm:text-sm">Loading requests...</span>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="backdrop-blur-md bg-white/70 dark:bg-slate-900/40 border border-slate-200/70 dark:border-slate-800/60 rounded-2xl p-8 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {searchQuery
                  ? `No ${statusLabels[selectedStatus].toLowerCase()} requests match "${searchQuery}".`
                  : selectedStatus === "return"
                    ? "No return requests at the moment."
                    : selectedStatus === "returned"
                      ? "No completed returns yet."
                      : `No ${statusLabels[selectedStatus].toLowerCase()} requests found.`}
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="mt-3 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300/80 dark:hover:bg-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
            {filteredRequests.map((req) => {
              const isExpired =
                req.expiry && new Date(req.expiry) < new Date();
              const isConfirmingDelete = confirmDeleteId === req._id;

              return (
                <motion.article
                  key={req._id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="backdrop-blur-xl bg-white/80 dark:bg-[#0a0e17]/95 border border-slate-200/80 dark:border-slate-800/90 rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-md hover:border-indigo-500/40 dark:hover:border-indigo-500/40 transition-all duration-200"
                >
                  {/* Top row: Member + Status Badges */}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-3.5 border-b border-slate-200/70 dark:border-slate-800/80">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                          {req.user?.name || "Unknown Member"}
                        </h2>
                        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 break-all">
                          #{req._id}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        Requested {new Date(req.requestedAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 flex-shrink-0">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                          req.status === "pending"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200"
                            : req.status === "approved"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200"
                              : req.status === "declined"
                                ? "bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200"
                                : req.status === "on-hold"
                                  ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/60 dark:text-yellow-200"
                                  : "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                        }`}
                      >
                        {req.status === "approved"
                          ? "Borrow approved"
                          : req.status === "returned"
                            ? "Returned"
                            : req.status.charAt(0).toUpperCase() +
                              req.status.slice(1)}
                      </span>

                      {req.returnStatus && req.returnStatus !== "none" && (
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                            req.returnStatus === "pending"
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200"
                              : req.returnStatus === "partial"
                                ? "bg-orange-100 text-orange-800 dark:bg-orange-900/60 dark:text-orange-200"
                                : "bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-200"
                          }`}
                        >
                          {req.returnStatus === "pending"
                            ? "Return pending"
                            : req.returnStatus === "partial"
                              ? "Returned (partial)"
                              : "Return approved"}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Purpose + Expiry */}
                  {(req.purpose || req.expiry) && (
                    <div className="my-3.5 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      {req.purpose && (
                        <p className="leading-relaxed">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            Purpose:
                          </span>{" "}
                          {req.purpose}
                        </p>
                      )}
                      {req.expiry && (
                        <p className="flex flex-wrap items-center gap-2 tabular-nums">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            Expiry:
                          </span>{" "}
                          <span>{new Date(req.expiry).toLocaleDateString()}</span>
                          {isExpired && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-100 dark:bg-rose-900/70 dark:text-rose-200 px-2 py-0.5 rounded-full">
                              <Clock className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
                              Expired
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Items */}
                  <ul
                    className={`grid gap-3 my-4 ${
                      req.items.length > 1 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"
                    }`}
                  >
                    {req.items.map((item, index) => {
                      const remaining =
                        item.quantityRequested - (item.quantityReturned || 0);

                      return (
                        <li
                          key={item.product?._id || `${req._id}-${index}`}
                          className="bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-3.5 rounded-xl"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <div className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                              {item.product?.name || "Unknown product"}
                              {item.product?.variant && (
                                <span className="ml-1.5 text-xs font-medium text-sky-600 dark:text-sky-400">
                                  ({item.product.variant})
                                </span>
                              )}
                            </div>
                            {item.product?.initialQuantity !== undefined && (
                              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 flex-shrink-0">
                                Stock {item.product.quantityAvailable}/
                                {item.product.initialQuantity}
                              </span>
                            )}
                          </div>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs tabular-nums text-slate-600 dark:text-slate-300">
                            <span>
                              <span className="font-medium">Requested:</span>{" "}
                              {item.quantityRequested}
                            </span>
                            {item.quantityReturned > 0 && (
                              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                                Returned: {item.quantityReturned}
                              </span>
                            )}
                            {item.pendingReturn > 0 && (
                              <span className="text-sky-700 dark:text-sky-400 font-medium">
                                Pending return: {item.pendingReturn}
                              </span>
                            )}
                            {remaining > 0 && req.status !== "declined" && (
                              <span className="text-amber-700 dark:text-amber-400 font-medium">
                                Remaining: {remaining}
                              </span>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row sm:flex-wrap justify-end gap-2 sm:gap-2.5 pt-2">
                    {(selectedStatus === "pending" ||
                      selectedStatus === "on-hold") &&
                      !isExpired && (
                        <>
                          <ActionButton
                            icon={<Check className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />}
                            label="Approve borrow"
                            color="bg-sky-600 hover:bg-sky-500"
                            loading={loadingActions[`${req._id}-approveBorrow`]}
                            onClick={() => handleAction(req._id, "approveBorrow")}
                          />
                          {selectedStatus === "pending" && (
                            <ActionButton
                              icon={<Pause className="w-3 h-3" strokeWidth={2} aria-hidden="true" />}
                              label="Put on hold"
                              color="bg-amber-600 hover:bg-amber-500"
                              loading={loadingActions[`${req._id}-hold`]}
                              onClick={() => handleAction(req._id, "hold")}
                            />
                          )}
                          <ActionButton
                            icon={<X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />}
                            label="Decline"
                            color="bg-rose-600 hover:bg-rose-500"
                            loading={loadingActions[`${req._id}-decline`]}
                            onClick={() => handleAction(req._id, "decline")}
                          />
                        </>
                      )}

                    {(selectedStatus === "return" ||
                      selectedStatus === "approved") &&
                      req.returnStatus === "pending" && (
                        <ActionButton
                          icon={<FaCheck className="w-3.5 h-3.5" aria-hidden="true" />}
                          label="Approve return"
                          color="bg-emerald-600 hover:bg-emerald-500"
                          loading={loadingActions[`${req._id}-approveReturn`]}
                          onClick={() => handleAction(req._id, "approveReturn")}
                        />
                      )}

                    {((selectedStatus === "approved" &&
                      req.returnStatus !== "pending") ||
                      (selectedStatus === "return" &&
                        req.returnStatus === "partial")) && (
                      <ActionButton
                        icon={<PackageOpen className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />}
                        label="Mark as returned"
                        color="bg-sky-600 hover:bg-sky-500"
                        loading={loadingActions[`${req._id}-returnDirect`]}
                        onClick={() => handleAction(req._id, "returnDirect")}
                      />
                    )}

                    {selectedStatus === "returned" &&
                      (isConfirmingDelete ? (
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <span className="text-xs text-rose-600 dark:text-rose-400 font-medium self-center">
                            Delete this record?
                          </span>
                          <ActionButton
                            icon={<Trash2 className="w-3 h-3" strokeWidth={2} aria-hidden="true" />}
                            label="Confirm delete"
                            color="bg-rose-600 hover:bg-rose-500"
                            loading={loadingActions[`${req._id}-delete`]}
                            onClick={() => handleAction(req._id, "delete")}
                          />
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="w-full sm:w-auto px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <ActionButton
                          icon={<FaTrashAlt className="w-3 h-3" aria-hidden="true" />}
                          label="Delete request"
                          color="bg-rose-600 hover:bg-rose-500"
                          loading={loadingActions[`${req._id}-delete`]}
                          onClick={() => setConfirmDeleteId(req._id)}
                        />
                      ))}
                  </div>
                </motion.article>
              );
            })}
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* Toast (positioned top-right below header so it never overlaps the bottom floating dock) */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="fixed top-20 right-4 sm:right-6 z-50 max-w-[90vw] sm:max-w-md"
          >
            <div
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-lg text-xs sm:text-sm font-medium text-white border ${
                toast.type === "error"
                  ? "bg-rose-600 border-rose-500"
                  : "bg-sky-600 border-sky-500"
              }`}
            >
              {toast.type === "error" ? (
                <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={2} aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" strokeWidth={2} aria-hidden="true" />
              )}
              <span>{toast.text}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ActionButton({ icon, label, color, loading, onClick }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={loading}
      whileTap={{ scale: 0.97 }}
      className={`w-full sm:w-auto px-4 py-2 rounded-full shadow-sm text-xs sm:text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 ${
        loading ? "opacity-70 cursor-not-allowed" : ""
      } ${color}`}
    >
      {loading ? (
        <>
          <span
            className="animate-spin border-2 border-white border-t-transparent rounded-full w-3.5 h-3.5"
            aria-hidden="true"
          />
          <span>Processing...</span>
        </>
      ) : (
        <>
          {icon}
          <span>{label}</span>
        </>
      )}
    </motion.button>
  );
}
