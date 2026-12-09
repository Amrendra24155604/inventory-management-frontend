import { useEffect, useState, useMemo } from "react";
import {
  RotateCcw,
  CheckCircle2,
  Clock,
  XCircle,
  PauseCircle,
  Check,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { authenticatedFetch } from "../../utils/auth.js";
import { subscribeBackendReconnect } from "../../utils/backendLifecycle.js";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import { BlurFade } from "@/components/ui/blur-fade";
import { EmptyBorrowsIllustration } from "@/components/svg/ProductIllustrations";

const statusOptions = ["approved", "pending", "returned", "declined", "onHold"];

const statusIcons = {
  approved: <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />,
  pending: <Clock className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />,
  returned: <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />,
  declined: <XCircle className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />,
  onHold: <PauseCircle className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />,
};

const statusLabels = {
  approved: "Approved",
  pending: "Pending",
  returned: "Returned",
  declined: "Declined",
  onHold: "On Hold",
};

export default function BorrowList() {
  const [requests, setRequests] = useState(() => {
    try {
      const cached = localStorage.getItem("cachedMyBorrows");
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [isLoading, setIsLoading] = useState(() => {
    try {
      const cached = localStorage.getItem("cachedMyBorrows");
      return !cached || JSON.parse(cached).length === 0;
    } catch {
      return true;
    }
  });
  const [returningId, setReturningId] = useState(null);
  const [returnItems, setReturnItems] = useState([]);
  const [submittingReturn, setSubmittingReturn] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("approved");
  const API_PORT = import.meta.env.VITE_API_PORT;

  useEffect(() => {
    const loadBorrows = () => {
      authenticatedFetch(`${API_PORT}/api/v1/auth/my`)
        .then((res) => res.json())
        .then((data) => {
          const list = data?.data || [];
          setRequests(list);
          try {
            localStorage.setItem("cachedMyBorrows", JSON.stringify(list));
          } catch {}
        })
        .catch((err) => console.error("Failed to fetch borrow requests:", err))
        .finally(() => setIsLoading(false));
    };

    loadBorrows();
    return subscribeBackendReconnect(loadBorrows);
  }, [API_PORT]);

  const openReturnForm = (request) => {
    setReturningId(request._id);
    setReturnItems(
      request.items.map((item) => ({
        product: item.product?._id || null,
        quantityRequested: item.quantityRequested,
        alreadyReturned: item.quantityReturned || 0,
        quantityReturned: 0,
        condition: "good",
        notes: "",
      }))
    );
  };

  const handleReturnSubmit = async () => {
    const currentReq = requests.find((r) => r._id === returningId);
    const validItems = returnItems
      .filter((item) => {
        const original = currentReq?.items?.find(
          (i) => (i.product?._id || i.product) === item.product
        );
        const alreadyReturned = Number(original?.quantityReturned || 0);
        const maxReturnable = Math.max(
          0,
          (original?.quantityRequested || 0) - alreadyReturned
        );
        return item.quantityReturned > 0 && maxReturnable > 0;
      })
      .map((item) => {
        const original = currentReq?.items?.find(
          (i) => (i.product?._id || i.product) === item.product
        );
        const alreadyReturned = Number(original?.quantityReturned || 0);
        const maxReturnable = Math.max(
          0,
          (original?.quantityRequested || 0) - alreadyReturned
        );
        return {
          product: item.product,
          quantityReturned: Math.min(Number(item.quantityReturned), maxReturnable),
          condition: item.condition,
          notes: item.notes,
        };
      });

    if (validItems.length === 0) {
      toast.error("Enter a valid quantity greater than 0 for at least one remaining item.");
      return;
    }

    setSubmittingReturn(true);
    try {
      const res = await authenticatedFetch(
        `${API_PORT}/api/v1/auth/${returningId}/return`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: validItems }),
        }
      );

      if (!res.ok) {
        const error = await res.json();
        toast.error(error.message || "Return failed.");
        return;
      }

      setReturningId(null);
      setReturnItems([]);
      toast.success("Return request submitted successfully!");

      const updated = await authenticatedFetch(`${API_PORT}/api/v1/auth/my`);
      const data = await updated.json();
      setRequests(data?.data || []);
    } catch (err) {
      console.error("Return failed:", err);
      toast.error("Something went wrong while submitting your return.");
    } finally {
      setSubmittingReturn(false);
    }
  };

  const grouped = useMemo(
    () => ({
      approved: requests.filter((r) => r.status === "approved"),
      pending: requests.filter((r) => r.status === "pending"),
      returned: requests.filter((r) => r.status === "returned"),
      declined: requests.filter((r) => r.status === "declined"),
      onHold: requests.filter((r) => r.status === "on-hold"),
    }),
    [requests]
  );

  const sortedRequests =
    selectedStatus === "approved"
      ? [...grouped.approved].sort((a, b) => {
          const aCanReturn = a.returnStatus !== "complete";
          const bCanReturn = b.returnStatus !== "complete";
          return bCanReturn - aCanReturn;
        })
      : grouped[selectedStatus];

  return (
    <div className="min-h-screen bg-transparent px-4 pt-8 pb-28 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <BlurFade delay={0.04}>
          <h1 className="type-page-title font-bold text-slate-900 dark:text-white font-display">
            My Borrows
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Track your hardware requests, approval statuses, and submit component returns.
          </p>
        </BlurFade>

        {/* Sliding Status Tabs */}
        <BlurFade delay={0.08}>
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter your borrow requests by status"
          >
          {statusOptions.map((status) => {
            const isActive = selectedStatus === status;
            const count = grouped[status]?.length || 0;

            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedStatus(status)}
                className={`relative px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-2 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:focus-visible:ring-[#a3e635] ${
                  isActive
                    ? "text-white border-transparent"
                    : "bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="my-borrows-tab"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className="absolute inset-0 rounded-full bg-slate-950 dark:bg-indigo-600"
                  />
                )}
                <span className="relative z-10">{statusIcons[status]}</span>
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
        </BlurFade>

        {/* Requests */}
        {isLoading && sortedRequests.length === 0 ? (
          <CardSkeletonGrid count={3} className="sm:grid-cols-1 lg:grid-cols-1" />
        ) : sortedRequests.length > 0 ? (
          <div className="space-y-5">
            <AnimatePresence mode="popLayout">
              {sortedRequests.map((req) => (
                <motion.article
                  key={req._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="backdrop-blur-xl bg-white/85 dark:bg-[#0a0e17]/95 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm p-5 sm:p-6"
                >
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 pb-3.5 border-b border-slate-200/70 dark:border-slate-800">
                    <div>
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400 break-all">
                        #{req._id}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        Requested {new Date(req.requestedAt).toLocaleString()}
                      </p>
                    </div>

                    <span
                      className={`self-start sm:self-auto inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                        req.status === "approved"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200"
                          : req.status === "returned"
                            ? "bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-200"
                            : req.status === "on-hold" || req.status === "on hold"
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200"
                              : req.status === "declined"
                                ? "bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200"
                                : "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                    </span>
                  </div>

                  {(req.purpose || req.expiry) && (
                    <div className="my-3.5 space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      {req.purpose && (
                        <p>
                          <span className="font-semibold">Purpose:</span>{" "}
                          {req.purpose}
                        </p>
                      )}
                      {req.expiry && (
                        <p className="flex flex-wrap items-center gap-2 tabular-nums">
                          <span className="font-semibold">Expiry:</span>{" "}
                          <span>{new Date(req.expiry).toLocaleDateString()}</span>
                          {new Date(req.expiry) < new Date() && (
                            <span className="text-[11px] font-semibold text-rose-700 bg-rose-100 dark:bg-rose-900/60 dark:text-rose-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
                              Expired
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Items */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-4">
                    {req.items.map((item, index) => {
                      const remaining =
                        item.quantityRequested - (item.quantityReturned || 0);
                      return (
                        <div
                          key={item.product?._id || `${req._id}-${index}`}
                          className="border border-slate-200/80 dark:border-slate-800 rounded-xl p-3.5 bg-slate-50/90 dark:bg-slate-950/60"
                        >
                          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                            {item.product?.name || "Unknown product"}
                            {item.product?.variant && (
                              <span className="ml-1.5 text-xs font-medium text-sky-600 dark:text-sky-400">
                                ({item.product.variant})
                              </span>
                            )}
                          </h2>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs tabular-nums text-slate-600 dark:text-slate-300">
                            <span>Requested: {item.quantityRequested}</span>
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
                          {item.notes && (
                            <p className="mt-2 text-xs italic text-slate-500 dark:text-slate-400">
                              “{item.notes}”
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Return trigger */}
                  {selectedStatus === "approved" &&
                    req.returnStatus !== "complete" &&
                    req.status !== "returned" && (
                      <div className="pt-2 flex justify-end">
                        {req.returnStatus === "pending" ? (
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 text-xs font-semibold">
                            <Clock className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
                            Return pending coordinator approval
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openReturnForm(req)}
                            className="inline-flex items-center gap-2 rounded-full bg-sky-600 hover:bg-sky-500 px-5 py-2 text-xs sm:text-sm font-semibold text-white transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                            <span>Return items</span>
                          </button>
                        )}
                      </div>
                    )}

                  {/* Animated Return Form */}
                  <AnimatePresence>
                    {returningId === req._id && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                        className="mt-5 border-t border-slate-200 dark:border-slate-800 pt-5 space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                            Return items
                          </h3>
                          <button
                            type="button"
                            onClick={() => setReturningId(null)}
                            aria-label="Close return form"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                          >
                            <X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                          </button>
                        </div>

                        <div className="space-y-3">
                          {returnItems.map((item, index) => {
                            const original = req.items.find(
                              (i) => i.product?._id === item.product
                            );
                            const alreadyReturned = original?.quantityReturned || 0;
                            const maxReturnable =
                              (original?.quantityRequested || 0) - alreadyReturned;

                            if (maxReturnable <= 0) {
                              return (
                                <div
                                  key={item.product || `${req._id}-return-${index}`}
                                  className="rounded-xl border border-slate-200/70 dark:border-slate-800 p-3.5 bg-slate-100/60 dark:bg-slate-950/40 text-xs text-emerald-700 dark:text-emerald-400 font-medium"
                                >
                                  {original?.product?.name || "Product"} — Already
                                  fully returned ({alreadyReturned} of{" "}
                                  {original?.quantityRequested})
                                </div>
                              );
                            }

                            return (
                              <div
                                key={item.product || `${req._id}-return-${index}`}
                                className="grid grid-cols-1 md:grid-cols-12 gap-3 border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-950/60"
                              >
                                <div className="md:col-span-4 space-y-1">
                                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                    {original?.product?.name || "Product"}
                                  </p>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                    Remaining: {maxReturnable}
                                  </p>
                                </div>

                                <div className="md:col-span-3">
                                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                                    Qty (max {maxReturnable})
                                    <input
                                      type="number"
                                      min="0"
                                      max={maxReturnable}
                                      value={item.quantityReturned}
                                      onChange={(e) =>
                                        setReturnItems((prev) =>
                                          prev.map((i, idx) =>
                                            idx === index
                                              ? {
                                                  ...i,
                                                  quantityReturned: Math.min(
                                                    Number(e.target.value),
                                                    maxReturnable
                                                  ),
                                                }
                                              : i
                                          )
                                        )
                                      }
                                      className="mt-1 w-full border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 text-xs font-mono tabular-nums"
                                    />
                                  </label>
                                </div>

                                <div className="md:col-span-2">
                                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                                    Condition
                                    <select
                                      value={item.condition}
                                      onChange={(e) =>
                                        setReturnItems((prev) =>
                                          prev.map((i, idx) =>
                                            idx === index
                                              ? { ...i, condition: e.target.value }
                                              : i
                                          )
                                        )
                                      }
                                      className="mt-1 w-full border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 text-xs"
                                    >
                                      <option value="good">Good</option>
                                      <option value="damaged">Damaged</option>
                                      <option value="lost">Lost</option>
                                    </select>
                                  </label>
                                </div>

                                <div className="md:col-span-3">
                                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                                    Notes
                                    <input
                                      type="text"
                                      value={item.notes}
                                      onChange={(e) =>
                                        setReturnItems((prev) =>
                                          prev.map((i, idx) =>
                                            idx === index
                                              ? { ...i, notes: e.target.value }
                                              : i
                                          )
                                        )
                                      }
                                      placeholder="Optional notes"
                                      className="mt-1 w-full border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 text-xs"
                                    />
                                  </label>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex justify-end gap-2.5">
                          <button
                            type="button"
                            onClick={() => setReturningId(null)}
                            className="px-4 py-2 rounded-full border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={submittingReturn}
                            onClick={handleReturnSubmit}
                            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 px-5 py-2 text-xs sm:text-sm font-semibold text-white disabled:opacity-60 transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                            <span>
                              {submittingReturn
                                ? "Submitting..."
                                : "Submit return"}
                            </span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <EmptyState
            illustration={<EmptyBorrowsIllustration className="w-40 h-32" />}
            title={`No ${statusLabels[selectedStatus].toLowerCase()} requests`}
            description="When you request or return components from the lab, they will appear here."
            action={
              <Link
                to="/inventory"
                className="inline-flex items-center px-4 py-2 rounded-full text-xs font-semibold bg-slate-950 dark:bg-[#a3e635] text-white dark:text-slate-950 hover:opacity-90 transition-opacity"
              >
                Browse inventory
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
}
