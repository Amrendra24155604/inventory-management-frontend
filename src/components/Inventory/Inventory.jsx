import { useEffect, useState, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import {
  Search,
  X,
  Check,
  ShoppingCart,
  ArrowRight,
  Calendar,
} from "lucide-react";
import { authenticatedFetch } from "../../utils/auth.js";
import { subscribeBackendReconnect } from "../../utils/backendLifecycle.js";
import { MagicCard } from "@/components/ui/magic-card";
import { BlurFade } from "@/components/ui/blur-fade";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import { EmptyInventoryIllustration } from "@/components/svg/ProductIllustrations";
import { NumberTicker } from "@/components/ui/number-ticker";
import { QuantityControl } from "@/components/ui/quantity-control";

export default function Inventory() {
  const API_PORT = import.meta.env.VITE_API_PORT;

  const [products, setProducts] = useState(() => {
    try {
      const cached = localStorage.getItem("cachedProducts");
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [isLoading, setIsLoading] = useState(() => {
    try {
      const cached = localStorage.getItem("cachedProducts");
      return !cached || JSON.parse(cached).length === 0;
    } catch {
      return true;
    }
  });
  const [selectedProducts, setSelectedProducts] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [enlargedImage, setEnlargedImage] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [purpose, setPurpose] = useState("");
  const [expiryEnabled, setExpiryEnabled] = useState(false);
  const [expiry, setExpiry] = useState(() => {
    const minExpiry = new Date();
    minExpiry.setMonth(minExpiry.getMonth() + 1);
    return minExpiry.toISOString().slice(0, 10);
  });

  const quantityRefs = useRef({});

  useEffect(() => {
    const loadInventory = () => {
      authenticatedFetch(`${API_PORT}/api/v1/auth/productList`)
        .then((res) => res.json())
        .then((data) => {
          const list = data?.data || data || [];
          setProducts(list);
          try {
            localStorage.setItem("cachedProducts", JSON.stringify(list));
          } catch {}
        })
        .catch((err) => console.error("Failed to fetch products:", err))
        .finally(() => setIsLoading(false));

      fetchBorrowedRequests();
    };

    loadInventory();
    return subscribeBackendReconnect(loadInventory);
  }, [API_PORT]);

  const fetchBorrowedRequests = () => {
    authenticatedFetch(`${API_PORT}/api/v1/auth/my`)
      .then((res) => res.json())
      .then((data) => {
        const list = data?.data || [];
        try {
          localStorage.setItem("cachedMyBorrows", JSON.stringify(list));
        } catch {}
      })
      .catch((err) => console.error("Failed to fetch borrow requests:", err));
  };

  const handleCheckboxToggle = (product) => {
    if (product.quantityAvailable <= 0) return;
    const productId = product._id;

    setSelectedProducts((prev) => {
      const updated = { ...prev };
      const wasSelected = productId in updated;

      if (wasSelected) {
        delete updated[productId];
      } else {
        updated[productId] = 1;
      }

      if (!wasSelected) {
        setTimeout(() => {
          const input = quantityRefs.current[productId];
          if (input) input.focus();
        }, 0);
      }

      return updated;
    });
  };

  const handleQuantityChange = (productId, quantityOrUpdater, maxAvailable) => {
    setSelectedProducts((prev) => {
      const current = prev[productId] || 1;
      const next =
        typeof quantityOrUpdater === "function"
          ? quantityOrUpdater(current)
          : quantityOrUpdater;
      const clamped = Math.max(1, Math.min(next || 1, maxAvailable || 999));
      return { ...prev, [productId]: clamped };
    });
  };

  const selectedItemsList = useMemo(() => {
    return Object.entries(selectedProducts)
      .filter(([_, qty]) => qty > 0)
      .map(([id, qty]) => {
        const product = products.find((p) => p._id === id);
        return { id, qty, product };
      })
      .filter((item) => item.product);
  }, [selectedProducts, products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (inStockOnly && (p.quantityAvailable || 0) <= 0) return false;
      if (!q) return true;
      return (
        p.name?.toLowerCase().includes(q) ||
        p.variant?.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, inStockOnly]);

  const handleBorrow = async (e) => {
    if (e) e.preventDefault();
    const items = Object.entries(selectedProducts)
      .filter(([_, qty]) => qty > 0)
      .map(([product, quantityRequested]) => ({ product, quantityRequested }));

    if (!purpose.trim()) {
      toast.error("Please specify a purpose for borrowing.");
      return;
    }

    if (expiryEnabled) {
      const minExpiry = new Date();
      minExpiry.setMonth(minExpiry.getMonth() + 1);
      const selectedExpiry = new Date(expiry);
      if (selectedExpiry < minExpiry) {
        toast.error("The expiry date must be at least 1 month from today.");
        return;
      }
    }

    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const res = await authenticatedFetch(`${API_PORT}/api/v1/auth/borrow`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          purpose,
          expiry: expiryEnabled ? expiry : null,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        toast.error(error.message || "Borrow request failed.");
        return;
      }

      const data = await res.json();
      if (!data.success) {
        toast.error(data.message || "Borrow request failed.");
        return;
      }

      setSelectedProducts({});
      setPurpose("");
      const minExpiry = new Date();
      minExpiry.setMonth(minExpiry.getMonth() + 1);
      setExpiry(minExpiry.toISOString().slice(0, 10));
      setExpiryEnabled(false);
      setCheckoutOpen(false);
      fetchBorrowedRequests();

      toast.success("Borrow request submitted successfully!");
    } catch (err) {
      console.error("Failed to submit borrow request:", err);
      toast.error("Something went wrong while submitting your borrow request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-transparent text-slate-900 dark:text-slate-100 px-4 pt-8 pb-36 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Header + Search */}
        <BlurFade
          delay={0.04}
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-4"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <h1 className="type-page-title font-bold text-slate-900 dark:text-white font-display">
                Component Inventory
              </h1>
              <span className="inline-flex items-center gap-1 whitespace-nowrap flex-shrink-0 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 dark:bg-slate-900 dark:text-[#a3e635] dark:border-slate-800">
                <NumberTicker value={filteredProducts.length} /> items
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Select components and quantities to build your lab borrow request.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search
                className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={2}
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search components..."
                aria-label="Search inventory"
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

            <button
              type="button"
              onClick={() => setInStockOnly((v) => !v)}
              aria-pressed={inStockOnly}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors ${
                inStockOnly
                  ? "bg-slate-950 text-white border-slate-950 dark:bg-[#a3e635] dark:text-slate-950 dark:border-[#a3e635]"
                  : "bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              In stock only
            </button>
          </div>
        </BlurFade>

        {/* Product Grid */}
        {isLoading && filteredProducts.length === 0 ? (
          <CardSkeletonGrid count={6} />
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            illustration={<EmptyInventoryIllustration className="w-44 h-36" />}
            title={
              searchQuery || inStockOnly
                ? "No matching components"
                : "Inventory is empty"
            }
            description={
              searchQuery || inStockOnly
                ? "No components match your current search or stock filter."
                : "No hardware components have been listed in the lab inventory yet."
            }
            action={
              searchQuery || inStockOnly ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setInStockOnly(false);
                  }}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-slate-950 dark:bg-[#a3e635] text-white dark:text-slate-950 hover:opacity-90 transition-opacity"
                >
                  Reset filters
                </button>
              ) : null
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredProducts.map((product) => {
              const isSelected = product._id in selectedProducts;
              const outOfStock = (product.quantityAvailable || 0) <= 0;
              const imgUrl =
                product.photoUrl ||
                `https://ui-avatars.com/api/?name=${
                  product.name?.charAt(0) || "P"
                }&background=0ea5e9&color=fff&size=256`;

              return (
                <MagicCard
                  key={product._id}
                  role="button"
                  tabIndex={outOfStock ? -1 : 0}
                  aria-pressed={isSelected}
                  onClick={() => handleCheckboxToggle(product)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleCheckboxToggle(product);
                    }
                  }}
                  className={`rounded-2xl border p-5 transition-all ${
                    outOfStock
                      ? "opacity-60 cursor-not-allowed border-slate-200/70 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30"
                      : isSelected
                        ? "cursor-pointer ring-2 ring-[#a3e635] border-indigo-950/30 bg-indigo-950/[0.04] dark:bg-[#0f1524]"
                        : "cursor-pointer border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0a0e17]/95 hover:border-indigo-500/40"
                  }`}
                  gradientSize={180}
                  gradientColor="#a3e635"
                  gradientOpacity={0.12}
                  gradientFrom="#312e81"
                  gradientTo="#a3e635"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <h2 className="text-base font-bold text-slate-900 dark:text-white font-display truncate">
                        {product.name}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Variant:{" "}
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {product.variant || "Standard"}
                        </span>
                      </p>
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold tabular-nums ${
                          outOfStock
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300"
                            : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                        }`}
                      >
                        {outOfStock
                          ? "Out of stock"
                          : `${product.quantityAvailable} available`}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEnlargedImage({ url: imgUrl, name: product.name });
                      }}
                      aria-label={`Inspect ${product.name} photo`}
                      className="relative w-16 h-16 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 flex-shrink-0 hover:scale-105 transition-transform"
                    >
                      <img
                        src={imgUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-200/70 dark:border-slate-800 flex items-start justify-between gap-3">
                    {isSelected ? (
                      <div className="flex-1 min-w-0">
                        <QuantityControl
                          id={`qty-${product._id}`}
                          inputRef={(el) => (quantityRefs.current[product._id] = el)}
                          value={selectedProducts[product._id]}
                          max={product.quantityAvailable}
                          onChange={(next) =>
                            handleQuantityChange(
                              product._id,
                              next,
                              product.quantityAvailable
                            )
                          }
                        />
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500 dark:text-slate-400 py-1">
                        {outOfStock ? "Unavailable" : "Click card to select"}
                      </span>
                    )}

                    <div
                      className={`mt-1 w-6 h-6 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors ${
                        isSelected
                          ? "bg-[#a3e635] border-[#84cc16] text-slate-950"
                          : "border-slate-300 dark:border-slate-600"
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />}
                    </div>
                  </div>
                </MagicCard>
              );
            })}
          </div>
        )}
      </div>

      {/* Sticky Borrow Tray (sits cleanly above bottom FloatingDock) */}
      <AnimatePresence>
        {selectedItemsList.length > 0 && !checkoutOpen && (
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-20 sm:bottom-24 inset-x-0 z-40 px-3 sm:px-4 pointer-events-none"
          >
            <div className="max-w-xl mx-auto pointer-events-auto rounded-2xl border border-slate-200/90 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl shadow-2xl px-3.5 sm:px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center flex-shrink-0">
                  <ShoppingCart className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    {selectedItemsList.length}{" "}
                    {selectedItemsList.length === 1 ? "component" : "components"}{" "}
                    selected
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Ready to add purpose & submit
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setSelectedProducts({})}
                  className="px-3 py-2 rounded-full text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Clear
                </button>
                <ShimmerButton
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  background="#a3e635"
                  shimmerColor="#f7fee7"
                  className="flex-1 sm:flex-initial px-4 py-2 text-xs sm:text-sm font-bold text-slate-950 gap-2"
                >
                  <span>Review request</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                </ShimmerButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Checkout Modal */}
      <AnimatePresence>
        {checkoutOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setCheckoutOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-display">
                  Submit borrow request
                </h2>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  aria-label="Close request modal"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>

              <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
                {selectedItemsList.map(({ id, qty, product }) => (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2 text-xs sm:text-sm"
                  >
                    <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {product.name}
                    </span>
                    <QuantityControl
                      compact
                      className="w-auto flex-shrink-0"
                      value={qty}
                      max={product.quantityAvailable}
                      onChange={(next) =>
                        handleQuantityChange(id, next, product.quantityAvailable)
                      }
                    />
                  </div>
                ))}
              </div>

              <form onSubmit={handleBorrow} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="borrow-purpose"
                    className="block text-xs font-mono font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200"
                  >
                    Purpose
                  </label>
                  <input
                    id="borrow-purpose"
                    type="text"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    placeholder="e.g., Line-follower robot for tech fest"
                    required
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={expiryEnabled}
                    onChange={(e) => setExpiryEnabled(e.target.checked)}
                    className="w-4 h-4 accent-sky-600 rounded"
                  />
                  <Calendar className="w-3.5 h-3.5 text-slate-400" strokeWidth={2} aria-hidden="true" />
                  <span>Add expiry date (optional, min 1 month)</span>
                </label>

                {expiryEnabled && (
                  <input
                    type="date"
                    value={expiry}
                    min={(() => {
                      const minDate = new Date();
                      minDate.setMonth(minDate.getMonth() + 1);
                      return minDate.toISOString().slice(0, 10);
                    })()}
                    onChange={(e) => setExpiry(e.target.value)}
                    required={expiryEnabled}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                )}

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    className="px-4 py-2 rounded-full border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 rounded-full bg-sky-600 hover:bg-sky-500 text-xs sm:text-sm font-semibold text-white disabled:opacity-60 transition-colors"
                  >
                    {submitting ? "Submitting..." : "Submit request"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image Lightbox */}
      <AnimatePresence>
        {enlargedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setEnlargedImage(null)}
          >
            <div className="relative max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setEnlargedImage(null)}
                aria-label="Close image preview"
                className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-slate-900 text-white border border-slate-700 flex items-center justify-center"
              >
                <X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
              </button>
              <motion.img
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                src={enlargedImage.url}
                alt={enlargedImage.name}
                className="w-full rounded-3xl border-2 border-sky-500/60 shadow-2xl object-cover"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
