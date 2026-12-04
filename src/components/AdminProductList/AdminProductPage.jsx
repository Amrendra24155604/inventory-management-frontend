import { useEffect, useMemo, useRef, useState } from "react";
import { Image as ImageIcon, Pencil, Search, Trash2, UploadCloud, X, ZoomIn } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { authenticatedFetch } from "../../utils/auth.js";
import { MagicCard } from "@/components/ui/magic-card";
import { BlurFade } from "@/components/ui/blur-fade";
import { EmptyState } from "@/components/ui/empty-state";
import { CardSkeletonGrid } from "@/components/ui/skeleton";
import { NumberTicker } from "@/components/ui/number-ticker";
import { EmptyInventoryIllustration } from "@/components/svg/ProductIllustrations";

export default function AdminProductPage({ menuOpen = false }) {
  const API_PORT = import.meta.env.VITE_API_PORT;
  const [products, setProducts] = useState(() => {
    try {
      const cached = localStorage.getItem("cachedProducts");
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState({
    name: "",
    variant: "",
    initialQuantity: 0,
    quantityAvailable: 0,
    photoUrl: "",
  });

  const [photoFile, setPhotoFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editingOriginal, setEditingOriginal] = useState(null);
  const [error, setError] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleteTargetProduct, setDeleteTargetProduct] = useState(null);
  const [enlargedImage, setEnlargedImage] = useState(null);

  const [restoreInitial, setRestoreInitial] = useState(false);
  const [restoreAvailable, setRestoreAvailable] = useState(false);
  const [loadingActions, setLoadingActions] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const formRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.variant?.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const token = localStorage.getItem("accessToken");

  // ActionButton Component (AdminBorrowApproval Style)
  const ActionButton = ({ label, color, loading, onClick }) => (
    <motion.button
      onClick={onClick}
      disabled={loading}
      whileTap={{ scale: 0.97 }}
      className={`w-full sm:w-auto px-4 py-2 rounded-full shadow text-xs sm:text-sm font-semibold text-white flex items-center justify-center transition-all ${loading ? "opacity-70 cursor-not-allowed" : ""
        } ${color}`}
    >
      {loading ? (
        <>
          <span className="animate-spin mr-2 border-2 border-white border-t-transparent rounded-full w-4 h-4" />
          Processing...
        </>
      ) : (
        label
      )}
    </motion.button>
  );

  const [isInitialLoading, setIsInitialLoading] = useState(() => {
    try {
      const cached = localStorage.getItem("cachedProducts");
      return !cached || JSON.parse(cached).length === 0;
    } catch {
      return true;
    }
  });

  const fetchProducts = async () => {
    try {
      const res = await authenticatedFetch(`${API_PORT}/api/v1/auth/productList`);
      if (!res.ok) throw new Error("Failed to fetch products");
      const data = await res.json();
      const list = data.data || data || [];
      setProducts(list);
      try {
        localStorage.setItem("cachedProducts", JSON.stringify(list));
      } catch {}
    } catch (err) {
      console.error(err);
      setError("Unable to load products. Please check your access.");
    } finally {
      setIsInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (!editingOriginal) return;

    setForm((prev) => ({
      ...prev,
      initialQuantity: restoreInitial
        ? editingOriginal.initialQuantity
        : prev.initialQuantity,
      quantityAvailable: restoreAvailable
        ? editingOriginal.quantityAvailable ?? editingOriginal.initialQuantity ?? 0
        : prev.quantityAvailable,
    }));
  }, [restoreInitial, restoreAvailable, editingOriginal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.initialQuantity < 0 || form.quantityAvailable < 0) {
      setError("Quantities cannot be negative.");
      return;
    }
    if (form.quantityAvailable > form.initialQuantity) {
      setError("Available quantity cannot exceed total quantity.");
      return;
    }

    const actionKey = editingId ? `edit-${editingId}` : "create";
    setLoadingActions(prev => ({ ...prev, [actionKey]: true }));

    let photoUrl = form.photoUrl;

    if (photoFile) {
      const uploadData = new FormData();
      uploadData.append("photos", photoFile);

      try {
        const uploadRes = await fetch(`${API_PORT}/api/v1/upload`, {
          method: "POST",
          body: uploadData,
        });
        const uploadJson = await uploadRes.json();

        if (uploadRes.ok && uploadJson.photos?.length > 0) {
          photoUrl = uploadJson.photos[0];
        }
      } catch (err) {
        console.error("Upload failed:", err);
        setError("Image upload failed");
        setLoadingActions(prev => ({ ...prev, [actionKey]: false }));
        return;
      }
    }

    const url = editingId
      ? `${API_PORT}/api/v1/auth/products/${editingId}`
      : `${API_PORT}/api/v1/auth/createProduct`;

    const method = editingId ? "PUT" : "POST";

    try {
      const res = await authenticatedFetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...form, photoUrl }),
      });

      if (!res.ok) throw new Error("Failed to submit product");

      const wasEditing = Boolean(editingId);
      resetFormState();
      fetchProducts();
      toast.success(wasEditing ? "Product updated successfully." : "Product created successfully.");
    } catch (err) {
      console.error(err);
      const msg = "Submission failed. Please check your input and access.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoadingActions(prev => {
        const next = { ...prev };
        delete next[actionKey];
        return next;
      });
    }
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name,
      variant: product.variant || "",
      initialQuantity: product.initialQuantity ?? 0,
      quantityAvailable: product.quantityAvailable ?? product.initialQuantity ?? 0,
      photoUrl: product.photoUrl || "",
    });
    setEditingId(product._id);
    setEditingOriginal(product);
    setPhotoFile(null);
    setRestoreInitial(false);
    setRestoreAvailable(false);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const confirmDelete = (productId, product) => {
    setDeleteTargetId(productId);
    setDeleteTargetProduct(product);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirmed = async () => {
    setLoadingActions(prev => ({ ...prev, [`delete-${deleteTargetId}`]: true }));

    try {
      const res = await authenticatedFetch(
        `${API_PORT}/api/v1/auth/products/${deleteTargetId}`,
        {
          method: "DELETE",
        }
      );

      if (!res.ok) throw new Error("Failed to delete product");

      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
      setDeleteTargetProduct(null);
      fetchProducts();
      toast.success("Product deleted successfully.");
    } catch (err) {
      console.error(err);
      const msg = "Failed to delete product. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoadingActions(prev => {
        const next = { ...prev };
        delete next[`delete-${deleteTargetId}`];
        return next;
      });
    }
  };

  const resetFormState = () => {
    setForm({
      name: "",
      variant: "",
      initialQuantity: 0,
      quantityAvailable: 0,
      photoUrl: "",
    });
    setPhotoFile(null);
    setEditingId(null);
    setEditingOriginal(null);
    setRestoreInitial(false);
    setRestoreAvailable(false);
  };

  const cancelEdit = () => {
    resetFormState();
  };

  return (
    <div className="min-h-screen bg-transparent text-slate-900 dark:text-slate-50 px-4 pt-8 pb-28 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className={`max-w-6xl mx-auto relative z-10 transition-all duration-300 ${menuOpen ? "blur-sm scale-[0.98]" : ""}`}>
        {/* Title */}
        <BlurFade delay={0.04} className="mb-8 sm:mb-10">
          <h1 className="type-page-title font-bold text-slate-900 dark:text-white font-display">
            Product Management
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Add, edit, restock, and manage lab components and photos.
          </p>
        </BlurFade>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 p-4 bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 rounded-2xl text-sm text-rose-800 dark:text-rose-200 font-medium text-center"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Products List */}
        <div className="mb-12">
          <BlurFade delay={0.08} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-display">
                All Products
              </h2>
              <span className="inline-flex items-center gap-1 whitespace-nowrap flex-shrink-0 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 dark:bg-slate-900 dark:text-[#a3e635] dark:border-slate-800">
                <NumberTicker value={filteredProducts.length} /> items
              </span>
            </div>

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
                placeholder="Search products or variants..."
                aria-label="Search admin products"
                className="w-full pl-9 pr-9 py-2 rounded-xl text-xs sm:text-sm bg-white/85 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-[#a3e635] transition-colors"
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

          {isInitialLoading && products.length === 0 ? (
            <CardSkeletonGrid count={4} className="md:grid-cols-2 lg:grid-cols-2" />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              illustration={<EmptyInventoryIllustration className="w-40 h-32" />}
              title={searchQuery ? "No matching products" : "No products listed yet"}
              description={
                searchQuery
                  ? `No products match "${searchQuery}".`
                  : "Create your first hardware component below to populate the lab inventory."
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
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product) => {
                  const total = Math.max(0, Number(product.initialQuantity) || 0);
                  const available = Math.max(
                    0,
                    Number(product.quantityAvailable ?? product.initialQuantity) || 0
                  );
                  const ratio = total > 0 ? Math.min(100, Math.round((available / total) * 100)) : 0;
                  const outOfStock = available <= 0;
                  const lowStock = !outOfStock && total > 0 && ratio <= 25;
                  const isEditing = editingId === product._id;
                  const thumbUrl =
                    product.photoUrl ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      product.name?.charAt(0) || "P"
                    )}&background=312e81&color=fff&size=256`;

                  return (
                    <motion.div
                      key={product._id}
                      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <MagicCard
                        className={`h-full rounded-3xl border bg-white/95 dark:bg-[#0b101b]/95 p-5 shadow-sm transition-all ${
                          isEditing
                            ? "ring-2 ring-[#a3e635] border-indigo-500/50"
                            : "border-slate-200/90 dark:border-slate-800 hover:border-indigo-500/40 dark:hover:border-[#a3e635]/40"
                        }`}
                        gradientSize={200}
                        gradientColor="#a3e635"
                        gradientOpacity={0.12}
                        gradientFrom="#312e81"
                        gradientTo="#a3e635"
                      >
                        <div className="flex flex-col justify-between h-full gap-4">
                          {/* Top: Info + Clickable Thumbnail */}
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0 flex-1 space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
                                    outOfStock
                                      ? "bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300"
                                      : lowStock
                                        ? "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
                                        : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                                  }`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      outOfStock
                                        ? "bg-rose-500"
                                        : lowStock
                                          ? "bg-amber-500"
                                          : "bg-emerald-500"
                                    }`}
                                  />
                                  {outOfStock ? "Out of stock" : lowStock ? "Low stock" : "In stock"}
                                </span>
                                {product.variant && (
                                  <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-indigo-50 text-indigo-700 dark:bg-slate-800 dark:text-slate-300 truncate max-w-[160px]">
                                    {product.variant}
                                  </span>
                                )}
                              </div>

                              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-display leading-snug line-clamp-2">
                                {product.name}
                              </h3>
                            </div>

                            <motion.button
                              type="button"
                              whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
                              whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
                              onClick={() => setEnlargedImage(thumbUrl)}
                              aria-label={`Enlarge ${product.name} image`}
                              className="group relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700/80 bg-slate-100 dark:bg-slate-900 flex-shrink-0 shadow-xs"
                            >
                              <img
                                src={thumbUrl}
                                alt={product.name}
                                className="w-full h-full object-cover object-center"
                              />
                              <span className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                                <ZoomIn className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                              </span>
                            </motion.button>
                          </div>

                          {/* Middle: Stock Telemetry + Progress Bar */}
                          <div className="space-y-2 rounded-2xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800/80 p-3">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-slate-500 dark:text-slate-400">
                                Available{" "}
                                <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                                  {available}
                                </span>
                              </span>
                              <span className="text-slate-500 dark:text-slate-400">
                                Total{" "}
                                <span className="font-mono font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                                  {total}
                                </span>
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                              <motion.div
                                initial={prefersReducedMotion ? false : { scaleX: 0 }}
                                whileInView={{ scaleX: ratio / 100 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={
                                  prefersReducedMotion
                                    ? { duration: 0.01 }
                                    : { duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.08 }
                                }
                                className={`h-full w-full origin-left rounded-full ${
                                  outOfStock
                                    ? "bg-rose-500"
                                    : lowStock
                                      ? "bg-amber-500"
                                      : "bg-indigo-600 dark:bg-[#a3e635]"
                                }`}
                              />
                            </div>
                          </div>

                          {/* Bottom: Touch-Friendly Actions */}
                          <div className="flex items-center gap-2.5 pt-1">
                            <motion.button
                              type="button"
                              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                              onClick={() => handleEdit(product)}
                              className="flex-1 h-10 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-indigo-500/50 hover:text-indigo-700 dark:hover:border-[#a3e635]/60 dark:hover:text-[#a3e635] transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                              <span>{isEditing ? "Editing" : "Edit"}</span>
                            </motion.button>
                            <motion.button
                              type="button"
                              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                              onClick={() => confirmDelete(product._id, product)}
                              className="flex-1 h-10 inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/80 dark:bg-rose-950/40 text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/70 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                              <span>Delete</span>
                            </motion.button>
                          </div>
                        </div>
                      </MagicCard>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Form Section */}
        <div ref={formRef} className="w-full max-w-4xl mx-auto scroll-mt-24">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-8 text-center text-slate-900 dark:text-white font-display">
            {editingId ? "Edit Product" : "Create New Product"}
          </h2>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleSubmit}
            className="w-full bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-3xl p-4 sm:p-6 lg:p-8 shadow-xl space-y-6"
          >
            {/* Form fields - SAME AS BEFORE */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
              {/* LEFT: Form Fields - UNCHANGED */}
              <div className="space-y-4 lg:space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    placeholder="Enter product name"
                    value={form.name}
                    onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-3 bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all shadow-sm h-12"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Variant (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Size, color, model, etc."
                    value={form.variant}
                    onChange={(e) => setForm((prev) => ({ ...prev, variant: e.target.value }))}
                    className="w-full px-4 py-3 bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all shadow-sm h-12"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center justify-between flex-wrap gap-2">
                    Total Quantity *
                    {editingOriginal && (
                      <label className="flex items-center gap-1 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={restoreInitial}
                          onChange={(e) => setRestoreInitial(e.target.checked)}
                          className="w-4 h-4 accent-sky-500 rounded"
                        />
                        <span className="text-slate-500 dark:text-slate-400">Restore ({editingOriginal.initialQuantity})</span>
                      </label>
                    )}
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={form.initialQuantity}
                    onChange={(e) => setForm((prev) => ({
                      ...prev,
                      initialQuantity: Math.max(0, Number(e.target.value))
                    }))}
                    className="w-full px-4 py-3 bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all shadow-sm h-12"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center justify-between flex-wrap gap-2">
                    Available Quantity *
                    {editingOriginal && (
                      <label className="flex items-center gap-1 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={restoreAvailable}
                          onChange={(e) => setRestoreAvailable(e.target.checked)}
                          className="w-4 h-4 accent-sky-500 rounded"
                        />
                        <span className="text-slate-500 dark:text-slate-400">
                          Restore ({editingOriginal.quantityAvailable ?? editingOriginal.initialQuantity})
                        </span>
                      </label>
                    )}
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={form.quantityAvailable}
                    onChange={(e) => setForm((prev) => ({
                      ...prev,
                      quantityAvailable: Math.max(0, Number(e.target.value))
                    }))}
                    className="w-full px-4 py-3 bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all shadow-sm h-12"
                    required
                  />
                </div>
              </div>

              {/* RIGHT: Image Upload - UNCHANGED */}
              <div className="space-y-4 lg:space-y-5">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
                  Product Image
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setPhotoFile(file);
                      if (file) {
                        setForm((prev) => ({ ...prev, photoUrl: "" }));
                      }
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer rounded-2xl"
                  />
                  <div className="w-full h-40 sm:h-48 lg:h-52 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50/70 dark:bg-slate-800/70 flex flex-col items-center justify-center hover:border-sky-400 hover:bg-sky-50/30 dark:hover:bg-sky-900/30 transition-all cursor-pointer p-6 shadow-sm hover:shadow-md">
                    {photoFile ? (
                      <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-2xl overflow-hidden mx-auto shadow-lg ring-2 ring-sky-500/30">
                        <img src={URL.createObjectURL(photoFile)} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                    ) : form.photoUrl ? (
                      <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-2xl overflow-hidden mx-auto shadow-lg ring-2 ring-sky-500/30">
                        <img src={form.photoUrl} alt="Current" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <>
                        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-indigo-600 dark:bg-[#a3e635] rounded-2xl flex items-center justify-center mb-3 shadow-lg">
                          <UploadCloud className="w-7 h-7 text-white dark:text-slate-950" strokeWidth={1.9} aria-hidden="true" />
                        </div>
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 text-center mb-1">Click to upload product image</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">PNG, JPG up to 5MB</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* SMALL ROUNDED CENTERED BUTTONS */}
            {/* Replace ONLY the buttons section with this: */}

            <div className="pt-6 border-t border-slate-200/50 dark:border-slate-700/50 px-4 sm:px-6">
              <div className="flex flex-wrap justify-center gap-4 max-w-md mx-auto">
                {editingId && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="px-8 py-3 rounded-3xl bg-slate-500 hover:bg-slate-600 text-white font-semibold text-sm shadow-xl hover:shadow-2xl transition-all border border-slate-400/30 whitespace-nowrap flex-1 sm:flex-none min-w-[120px] h-12"
                  >
                    <span className="inline-flex items-center justify-center gap-1.5">
                      <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                      <span>Cancel</span>
                    </span>
                  </button>
                )}
                <button
                  type="submit"
                  disabled={loadingActions[editingId ? `edit-${editingId}` : "create"]}
                  className="px-8 py-3 rounded-3xl bg-slate-950 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-semibold text-sm shadow-2xl transition-all border border-slate-800 dark:border-indigo-400/30 whitespace-nowrap flex-1 sm:flex-none min-w-[140px] h-12 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loadingActions[editingId ? `edit-${editingId}` : "create"]
                    ? "Loading..."
                    : editingId ? "Update Product" : "Create Product"
                  }
                </button>
              </div>
            </div>

          </motion.form>
        </div>


      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal />

      {/* Image Lightbox Modal */}
      <ImageLightbox />
    </div>
  );

  // Delete Confirmation Modal Component
  function DeleteConfirmModal() {
    return (
      <AnimatePresence>
        {showDeleteConfirm && deleteTargetProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => {
              setShowDeleteConfirm(false);
              setDeleteTargetId(null);
              setDeleteTargetProduct(null);
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="w-full max-w-md bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-6 pb-4 border-b border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-50">
                    <Trash2 className="w-5 h-5 text-rose-500" strokeWidth={2} aria-hidden="true" />
                    <span>Delete Product</span>
                  </h3>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeleteTargetId(null);
                      setDeleteTargetProduct(null);
                    }}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                  >
                    <X className="w-5 h-5 text-slate-500 dark:text-slate-400" strokeWidth={2} aria-hidden="true" />
                  </motion.button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="text-center mb-6">
                  <div className="w-20 h-20 mx-auto mb-4 bg-rose-100 dark:bg-rose-900/50 rounded-2xl flex items-center justify-center">
                    <Trash2 className="w-10 h-10 text-rose-600 dark:text-rose-400" strokeWidth={1.8} aria-hidden="true" />
                  </div>
                  <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2">
                    Delete "{deleteTargetProduct.name}"?
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    This action <strong>cannot be undone</strong>. Product <span className="font-semibold">{deleteTargetProduct.variant || 'N/A'}</span> and all related data will be permanently removed.
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 pb-6 pt-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 rounded-b-3xl">
                <div className="flex flex-col sm:flex-row gap-3 justify-end">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeleteTargetId(null);
                      setDeleteTargetProduct(null);
                    }}
                    className="flex-1 sm:flex-none px-5 py-2.5 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-2xl font-medium text-xs sm:text-sm shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                  >
                    Cancel
                  </motion.button>

                  <ActionButton
                    label="Delete Product"
                    color="bg-rose-600 hover:bg-rose-500"
                    loading={loadingActions[`delete-${deleteTargetId}`]}
                    onClick={handleDeleteConfirmed}
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  // Image Lightbox Modal Component
  function ImageLightbox() {
    return (
      <AnimatePresence>
        {enlargedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1000] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setEnlargedImage(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="w-full max-w-4xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-2xl p-6"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200 dark:border-slate-700">
                <h4 className="flex items-center gap-2 text-xl font-semibold text-slate-900 dark:text-slate-50">
                  <ImageIcon className="w-5 h-5 text-indigo-600 dark:text-[#a3e635]" strokeWidth={2} aria-hidden="true" />
                  <span>Product Image</span>
                </h4>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setEnlargedImage(null)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5 text-slate-500 dark:text-slate-400" strokeWidth={2} aria-hidden="true" />
                </motion.button>
              </div>

              {/* Image */}
              <div className="max-h-[60vh] overflow-auto flex justify-center p-4">
                <img
                  src={enlargedImage}
                  alt="Product"
                  className="w-full h-auto max-h-[50vh] object-contain rounded-2xl shadow-xl max-w-full"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }
}



// import { useEffect, useState } from "react";
// import { FaEdit, FaTrashAlt } from "react-icons/fa";
// import { AnimatePresence, motion } from "motion/react";


// export default function AdminProductPage({ menuOpen = false }) {
//   const API_PORT = import.meta.env.VITE_API_PORT;
//   const [products, setProducts] = useState([]);


//   const [form, setForm] = useState({
//     name: "",
//     variant: "",
//     initialQuantity: 0,      // total quantity ever added
//     quantityAvailable: 0,    // currently available
//     photoUrl: "",
//   });


//   const [photoFile, setPhotoFile] = useState(null);
//   const [editingId, setEditingId] = useState(null);
//   const [editingOriginal, setEditingOriginal] = useState(null); // keep original product


//   const [error, setError] = useState("");
//   const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
//   const [deleteTargetId, setDeleteTargetId] = useState(null);
//   const [enlargedImage, setEnlargedImage] = useState(null);


//   const [restoreInitial, setRestoreInitial] = useState(false);
//   const [restoreAvailable, setRestoreAvailable] = useState(false);


//   const token = localStorage.getItem("token");


//   const fetchProducts = async () => {
//     try {
//       const res = await fetch(`${API_PORT}/api/v1/auth/productList`, {
//         headers: { Authorization: `Bearer ${token}` },
//         credentials: "include",
//       });
//       if (!res.ok) throw new Error("Failed to fetch products");
//       const data = await res.json();
//       setProducts(data);
//     } catch (err) {
//       console.error(err);
//       setError("Unable to load products. Please check your access.");
//     }
//   };


//   useEffect(() => {
//     fetchProducts();
//   }, []);


//   // when toggling restore checkboxes, update form from original
//   useEffect(() => {
//     if (!editingOriginal) return;


//     setForm((prev) => ({
//       ...prev,
//       initialQuantity: restoreInitial
//         ? editingOriginal.initialQuantity
//         : prev.initialQuantity,
//       quantityAvailable: restoreAvailable
//         ? editingOriginal.quantityAvailable
//         : prev.quantityAvailable,
//     }));
//   }, [restoreInitial, restoreAvailable, editingOriginal]);


//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");


//     if (form.initialQuantity < 0 || form.quantityAvailable < 0) {
//       setError("Quantities cannot be negative.");
//       return;
//     }
//     if (form.quantityAvailable > form.initialQuantity) {
//       setError("Available quantity cannot exceed total quantity.");
//       return;
//     }


//     let photoUrl = form.photoUrl;


//     if (photoFile) {
//       const uploadData = new FormData();
//       uploadData.append("photos", photoFile);


//       try {
//         const uploadRes = await fetch(`${API_PORT}/api/v1/upload`, {
//           method: "POST",
//           body: uploadData,
//         });
//         const uploadJson = await uploadRes.json();


//         if (uploadRes.ok && uploadJson.photos?.length > 0) {
//           photoUrl = uploadJson.photos[0];
//         }
//       } catch (err) {
//         console.error("Upload failed:", err);
//         setError("Image upload failed");
//         return;
//       }
//     }


//     const url = editingId
//       ? `${API_PORT}/api/v1/auth/products/${editingId}`
//       : `${API_PORT}/api/v1/auth/createProduct`;


//     const method = editingId ? "PUT" : "POST";


//     try {
//       const res = await fetch(url, {
//         method,
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//         credentials: "include",
//         body: JSON.stringify({ ...form, photoUrl }),
//       });


//       if (!res.ok) throw new Error("Failed to submit product");


//       resetFormState();
//       fetchProducts();
//     } catch (err) {
//       console.error(err);
//       setError("Submission failed. Please check your input and access.");
//     }
//   };


//   const handleEdit = (product) => {
//     setForm({
//       name: product.name,
//       variant: product.variant,
//       initialQuantity: product.initialQuantity ?? 0,
//       quantityAvailable: product.quantityAvailable ?? product.initialQuantity ?? 0,
//       photoUrl: product.photoUrl || "",
//     });
//     setEditingId(product._id);
//     setEditingOriginal(product);
//     setPhotoFile(null);
//     setRestoreInitial(false);
//     setRestoreAvailable(false);
//   };


//   const confirmDelete = (productId) => {
//     setDeleteTargetId(productId);
//     setShowDeleteConfirm(true);
//   };


//   const handleDeleteConfirmed = async () => {
//     try {
//       const res = await fetch(
//         `${API_PORT}/api/v1/auth/products/${deleteTargetId}`,
//         {
//           method: "DELETE",
//           headers: { Authorization: `Bearer ${token}` },
//           credentials: "include",
//         }
//       );


//       if (!res.ok) throw new Error("Failed to delete product");


//       setShowDeleteConfirm(false);
//       setDeleteTargetId(null);
//       fetchProducts();
//     } catch (err) {
//       console.error(err);
//       setError("Failed to delete product. Please try again.");
//     }
//   };


//   const resetFormState = () => {
//     setForm({
//       name: "",
//       variant: "",
//       initialQuantity: 0,
//       quantityAvailable: 0,
//       photoUrl: "",
//     });
//     setPhotoFile(null);
//     setEditingId(null);
//     setEditingOriginal(null);
//     setRestoreInitial(false);
//     setRestoreAvailable(false);
//   };


//   const cancelEdit = () => {
//     resetFormState();
//   };


//   return (
//     <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 relative overflow-hidden">
//       {/* soft blobs */}
//       <div className="pointer-events-none absolute -top-16 -left-24 h-44 w-44 rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-500/30" />
//       <div className="pointer-events-none absolute -bottom-20 -right-28 h-48 w-48 rounded-full bg-indigo-300/30 blur-3xl dark:bg-indigo-600/30" />


//       <div
//         className={`relative z-10 transition duration-300 ${
//           menuOpen ? "blur-sm scale-[0.98]" : "blur-0 scale-100"
//         }`}
//       >
//         <section className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
//           {/* page title */}
//           <h1 className="relative text-2xl sm:text-3xl md:text-4xl font-semibold text-center text-slate-900 dark:text-slate-50 mb-8">
//             🛠 Admin{" "}
//             <span className="bg-gradient-to-r from-sky-500 to-indigo-500 bg-clip-text text-transparent">
//               product management
//             </span>
//           </h1>


//           <AnimatePresence>
//             {error && (
//               <motion.div
//                 initial={{ opacity: 0, y: -10 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 exit={{ opacity: 0, y: -10 }}
//                 className="mb-4 text-rose-600 dark:text-rose-400 text-sm text-center font-medium"
//               >
//                 {error}
//               </motion.div>
//             )}
//           </AnimatePresence>


//           {/* product list */}
//           <div className="mb-10">
//             <h2 className="relative text-xl sm:text-2xl font-semibold mb-6 text-center text-slate-900 dark:text-slate-50">
//               📦{" "}
//               <span className="bg-gradient-to-r from-sky-500 to-indigo-500 bg-clip-text text-transparent">
//                 all products
//               </span>
//             </h2>


//             <div className="grid sm:grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
//               {products.map((product) => (
//                 <motion.div
//                   key={product._id}
//                   initial={{ opacity: 0, scale: 0.97 }}
//                   animate={{ opacity: 1, scale: 1 }}
//                   transition={{ duration: 0.2 }}
//                   whileHover={{ scale: 1.02 }}
//                   className={`flex justify-between items-center p-4 sm:p-5 rounded-2xl shadow-sm border transition-colors ${
//                     editingId === product._id
//                       ? "border-sky-500 bg-sky-50 dark:bg-sky-900/30"
//                       : "border-slate-200 bg-white/95 dark:border-slate-700 dark:bg-slate-900/95"
//                   }`}
//                 >
//                   {/* left: text */}
//                   <div className="flex flex-col items-start gap-1.5 text-left">
//                     <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50">
//                       {product.name}
//                     </h3>
//                     <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
//                       Variant: <span className="font-medium">{product.variant}</span>
//                     </p>
//                     <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
//                       Total quantity:{" "}
//                       <span className="font-medium">
//                         {product.initialQuantity}
//                       </span>
//                     </p>
//                     <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
//                       Available:{" "}
//                       <span className="font-medium">
//                         {product.quantityAvailable ?? product.initialQuantity}
//                       </span>
//                     </p>
//                   </div>


//                   {/* right: image + actions */}
//                   <div className="flex flex-col items-end gap-3">
//                     <button
//                       type="button"
//                       onClick={() =>
//                         setEnlargedImage(
//                           product.photoUrl ||
//                             `https://ui-avatars.com/api/?name=${product.name?.charAt(
//                               0
//                             )}&background=0ea5e9&color=fff&size=512`
//                         )
//                       }
//                       className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-sky-400 shadow-sm transform transition hover:scale-105 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-sky-400"
//                     >
//                       <img
//                         src={
//                           product.photoUrl ||
//                           `https://ui-avatars.com/api/?name=${product.name?.charAt(
//                             0
//                           )}&background=0ea5e9&color=fff&size=128`
//                         }
//                         alt={product.name}
//                         className="w-full h-full object-cover object-center"
//                       />
//                     </button>


//                     <div className="flex w-full justify-end items-center gap-2">
//                       <button
//                         onClick={() => handleEdit(product)}
//                         className="inline-flex items-center justify-center rounded-full border border-sky-200 dark:border-sky-500/60 bg-sky-50/70 dark:bg-sky-900/40 px-3 py-1.5 text-xs sm:text-sm text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-800 transition shadow-sm hover:shadow-md"
//                         title="Edit product"
//                       >
//                         <FaEdit className="mr-1" />
//                         <span className="hidden sm:inline">Edit</span>
//                       </button>
//                       <button
//                         onClick={() => confirmDelete(product._id)}
//                         className="inline-flex items-center justify-center rounded-full border border-rose-200 dark:border-rose-500/60 bg-rose-50/80 dark:bg-rose-900/40 px-3 py-1.5 text-xs sm:text-sm text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-800 transition shadow-sm hover:shadow-md"
//                         title="Delete product"
//                       >
//                         <FaTrashAlt className="mr-1" />
//                         <span className="hidden sm:inline">Delete</span>
//                       </button>
//                     </div>
//                   </div>
//                 </motion.div>
//               ))}
//             </div>
//           </div>


//           {/* form section */}
//           <div className="max-w-4xl mx-auto mb-6">
//             <h2 className="relative text-xl sm:text-2xl font-semibold mb-6 text-center text-slate-900 dark:text-slate-50">
//               {editingId ? "✏️" : "➕"}{" "}
//               <span className="bg-gradient-to-r from-sky-500 to-indigo-500 bg-clip-text text-transparent">
//                 {editingId ? "edit product" : "create new product"}
//               </span>
//             </h2>


//             <form
//               onSubmit={handleSubmit}
//               className="bg-white/95 dark:bg-slate-900/95 p-5 sm:p-6 rounded-2xl shadow-sm space-y-5 border border-slate-200 dark:border-slate-700"
//             >
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                 <div className="flex flex-col gap-4">
//                   <input
//                     type="text"
//                     placeholder="Product name"
//                     value={form.name}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, name: e.target.value }))
//                     }
//                     className="p-2.5 border border-slate-300 rounded-lg bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-50 focus:ring-2 focus:ring-sky-500 outline-none"
//                     required
//                   />
//                   <input
//                     type="text"
//                     placeholder="Variant"
//                     value={form.variant}
//                     onChange={(e) =>
//                       setForm((prev) => ({ ...prev, variant: e.target.value }))
//                     }
//                     className="p-2.5 border border-slate-300 rounded-lg bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-50 focus:ring-2 focus:ring-sky-500 outline-none"
//                     required
//                   />


//                   {/* total quantity with restore option */}
//                   <div className="space-y-1">
//                     <div className="flex items-center justify-between gap-2">
//                       <label className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
//                         Total quantity (initialQuantity)
//                       </label>
//                       {editingOriginal && (
//                         <label className="flex items-center gap-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 cursor-pointer">
//                           <input
//                             type="checkbox"
//                             checked={restoreInitial}
//                             onChange={(e) => setRestoreInitial(e.target.checked)}
//                             className="w-3 h-3 accent-sky-600"
//                           />
//                           <span>Restore old ({editingOriginal.initialQuantity})</span>
//                         </label>
//                       )}
//                     </div>
//                     <input
//                       type="number"
//                       min="0"
//                       placeholder="Total quantity"
//                       value={form.initialQuantity}
//                       onChange={(e) =>
//                         setForm((prev) => ({
//                           ...prev,
//                           initialQuantity: Math.max(0, Number(e.target.value)),
//                         }))
//                       }
//                       className="p-2.5 border border-slate-300 rounded-lg bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-50 focus:ring-2 focus:ring-sky-500 outline-none"
//                       required
//                     />
//                   </div>


//                   {/* available quantity with restore option */}
//                   <div className="space-y-1">
//                     <div className="flex items-center justify-between gap-2">
//                       <label className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
//                         Quantity available (quantityAvailable)
//                       </label>
//                       {editingOriginal && (
//                         <label className="flex items-center gap-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 cursor-pointer">
//                           <input
//                             type="checkbox"
//                             checked={restoreAvailable}
//                             onChange={(e) =>
//                               setRestoreAvailable(e.target.checked)
//                             }
//                             className="w-3 h-3 accent-sky-600"
//                           />
//                           <span>
//                             Restore old (
//                             {editingOriginal.quantityAvailable ??
//                               editingOriginal.initialQuantity}
//                             )
//                           </span>
//                         </label>
//                       )}
//                     </div>
//                     <input
//                       type="number"
//                       min="0"
//                       placeholder="Quantity available"
//                       value={form.quantityAvailable}
//                       onChange={(e) =>
//                         setForm((prev) => ({
//                           ...prev,
//                           quantityAvailable: Math.max(0, Number(e.target.value)),
//                         }))
//                       }
//                       className="p-2.5 border border-slate-300 rounded-lg bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-50 focus:ring-2 focus:ring-sky-500 outline-none"
//                       required
//                     />
//                   </div>
//                 </div>


//                 {/* image upload column stays identical to your code */}
//                 <div>
//                   <label className="flex flex-col gap-1 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
//                     <span>Product image</span>
//                     <label className="flex flex-col items-center justify-center w-full h-28 sm:h-32 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg cursor-pointer bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
//                       <div className="flex flex-col items-center justify-center pt-4 pb-4">
//                         {/* icon + text same as before */}
//                         {/* ... */}
//                       </div>
//                       <input
//                         type="file"
//                         accept="image/*"
//                         onChange={(e) => {
//                           const file = e.target.files?.[0] || null;
//                           setPhotoFile(file);
//                           if (file) {
//                             setForm((prev) => ({ ...prev, photoUrl: "" }));
//                           }
//                         }}
//                         className="hidden"
//                       />
//                     </label>
//                   </label>
//                 </div>
//               </div>


//               {photoFile && (
//                 <div className="flex justify-center mt-3">
//                   <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-2 border-sky-400 shadow-sm transform transition hover:scale-105">
//                     <img
//                       src={URL.createObjectURL(photoFile)}
//                       alt="Preview"
//                       className="w-full h-full object-cover"
//                     />
//                   </div>
//                 </div>
//               )}


//               <div className="flex justify-center gap-4 mt-4">
//                 <button
//                   type="submit"
//                   className="px-6 py-2.5 bg-sky-500 hover:bg-sky-400 text-xs sm:text-sm text-white rounded-full font-semibold shadow-md transition transform hover:scale-105"
//                 >
//                   {editingId ? "Update product" : "Create product"}
//                 </button>
//                 {editingId && (
//                   <button
//                     type="button"
//                     onClick={cancelEdit}
//                     className="px-5 py-2.5 bg-slate-200 dark:bg-slate-700 text-xs sm:text-sm text-slate-800 dark:text-slate-50 rounded-full hover:bg-slate-300 dark:hover:bg-slate-600 transition font-semibold"
//                   >
//                     Cancel
//                   </button>
//                 )}
//               </div>
//             </form>
//           </div>
//         </section>
//       </div>


//       {/* delete confirmation & image lightbox kept same as your original */}
//     </main>
//   );}