"use client";

import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { formatPrice, cleanImageUrls } from "@/lib/utils";
import { Flame, Calendar, Clock, Edit3, XCircle, Search, Sparkles, Filter, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminSalesPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [filter, setFilter] = useState<"all" | "active" | "scheduled" | "expired" | "nosale">("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Edit Sale Modal
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [salePrice, setSalePrice] = useState("");
  const [saleStart, setSaleStart] = useState("");
  const [saleEnd, setSaleEnd] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const fetchSales = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/sales?filter=${filter}`);
      const data = await res.json();
      setProducts(data.products || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load sales");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, [filter]);

  const handleOpenEditModal = (p: any) => {
    setSelectedProduct(p);
    setSalePrice(p.salePrice ? p.salePrice.toString() : Math.round((p.regularPrice || p.price) * 0.85).toString());
    setSaleStart(p.saleStart ? new Date(p.saleStart).toISOString().slice(0, 16) : "");
    setSaleEnd(p.saleEnd ? new Date(p.saleEnd).toISOString().slice(0, 16) : "");
  };

  const handleApply24HourPreset = () => {
    const now = new Date();
    const end = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    // Format to YYYY-MM-DDTHH:mm local
    const toLocalISO = (d: Date) => {
      const pad = (n: number) => (n < 10 ? "0" + n : n);
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };
    setSaleStart(toLocalISO(now));
    setSaleEnd(toLocalISO(end));
    toast.success("Preset: 24-Hour Flash Sale scheduled!");
  };

  const handleQuick24HourFlashSale = async (p: any) => {
    const defaultPrice = p.salePrice || Math.round((p.regularPrice || p.price) * 0.85);
    const now = new Date();
    const end = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    try {
      const res = await fetch("/api/admin/sales", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: p.id,
          salePrice: defaultPrice,
          saleStart: now.toISOString(),
          saleEnd: end.toISOString(),
          isSale: true,
        }),
      });

      if (res.ok) {
        toast.success(`⚡ 24-Hour Flash Sale activated for ${p.name}!`);
        fetchSales();
      } else {
        toast.error("Failed to start 24-hour flash sale");
      }
    } catch {
      toast.error("Network error starting flash sale");
    }
  };

  const handleSaveSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !salePrice) return;

    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/sales", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProduct.id,
          salePrice: parseFloat(salePrice),
          saleStart: saleStart || null,
          saleEnd: saleEnd || null,
          isSale: true,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to update sale");
        return;
      }

      toast.success("Sale scheduled/updated successfully!");
      setSelectedProduct(null);
      fetchSales();
    } catch (err: any) {
      toast.error("Error updating sale");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelSale = async (p: any) => {
    if (!confirm(`Cancel/remove sale discount for "${p.name}"?`)) return;

    try {
      const res = await fetch("/api/admin/sales", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: p.id,
          isSale: false,
        }),
      });

      if (res.ok) {
        toast.success("Sale removed. Product returned to regular price.");
        fetchSales();
      }
    } catch (err) {
      toast.error("Failed to cancel sale");
    }
  };

  const activeCount = products.filter((p) => p.saleStatus === "ACTIVE").length;
  const scheduledCount = products.filter((p) => p.saleStatus === "SCHEDULED").length;
  const expiredCount = products.filter((p) => p.saleStatus === "EXPIRED").length;

  const filteredDisplay = products.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.brand?.name?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-brand-dark flex">
      <AdminSidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-6">
          <div>
            <span className="text-rose-500 font-bold text-xs uppercase tracking-widest flex items-center gap-1.5">
              <Flame size={15} /> PROMOTIONS & DEALS
            </span>
            <h1 className="font-display font-extrabold text-3xl text-brand-text uppercase tracking-wider mt-0.5">
              SALE MANAGEMENT & SCHEDULER
            </h1>
            <p className="text-xs text-brand-muted mt-1">
              Set sale prices, scheduled date/times, and automatic expiration without manual toggling.
            </p>
          </div>
        </div>

        {/* KPI Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-brand-card border border-brand-border rounded-2xl p-5 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-xs text-brand-muted font-bold uppercase">
              <span>Active Sales</span>
              <Flame size={16} className="text-rose-500" />
            </div>
            <div className="text-2xl font-black text-brand-text">{activeCount}</div>
            <p className="text-[11px] text-emerald-500 font-semibold">Live on homepage deals & storefront</p>
          </div>

          <div className="bg-brand-card border border-brand-border rounded-2xl p-5 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-xs text-brand-muted font-bold uppercase">
              <span>Upcoming / Scheduled</span>
              <Calendar size={16} className="text-blue-400" />
            </div>
            <div className="text-2xl font-black text-brand-text">{scheduledCount}</div>
            <p className="text-[11px] text-blue-400 font-semibold">Activates automatically on start date</p>
          </div>

          <div className="bg-brand-card border border-brand-border rounded-2xl p-5 shadow-sm space-y-1">
            <div className="flex items-center justify-between text-xs text-brand-muted font-bold uppercase">
              <span>Auto-Expired</span>
              <Clock size={16} className="text-amber-400" />
            </div>
            <div className="text-2xl font-black text-brand-text">{expiredCount}</div>
            <p className="text-[11px] text-amber-400 font-semibold">Reverted back to regular price</p>
          </div>
        </div>

        {/* Filter Tabs & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex items-center bg-brand-card border border-brand-border p-1 rounded-xl text-xs font-bold overflow-x-auto">
            {(
              [
                { id: "all", label: "All Products" },
                { id: "active", label: "🔥 Active Deals" },
                { id: "scheduled", label: "📅 Scheduled" },
                { id: "expired", label: "⏳ Expired" },
                { id: "nosale", label: "Regular Catalog" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setFilter(t.id)}
                className={`px-3.5 py-2 rounded-lg transition-all shrink-0 ${
                  filter === t.id
                    ? "bg-brand-500 text-black shadow-sm"
                    : "text-brand-muted hover:text-brand-text"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative max-w-xs w-full">
            <input
              type="text"
              placeholder="Search shoe name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-brand-card border border-brand-border text-brand-text text-xs rounded-xl py-2.5 pl-3.5 pr-9 focus:outline-none focus:border-brand-500"
            />
            <Search size={15} className="absolute right-3 top-3 text-brand-muted" />
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden shadow-sm">
          {isLoading ? (
            <div className="p-12 text-center text-xs text-brand-muted">Loading sale catalog...</div>
          ) : filteredDisplay.length === 0 ? (
            <div className="p-12 text-center text-xs text-brand-muted">No products found for this filter.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-brand-dark border-b border-brand-border text-brand-muted uppercase font-bold text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4">Product</th>
                    <th className="py-3.5 px-4">Brand</th>
                    <th className="py-3.5 px-4">Regular Price</th>
                    <th className="py-3.5 px-4">Sale Price</th>
                    <th className="py-3.5 px-4">Discount</th>
                    <th className="py-3.5 px-4">Sale Schedule</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/60">
                  {filteredDisplay.map((p) => {
                    const imgs = cleanImageUrls(p.images);
                    return (
                      <tr key={p.id} className="hover:bg-brand-dark/40 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={imgs[0]}
                              alt={p.name}
                              className="w-10 h-10 object-cover rounded-lg border border-brand-border shrink-0"
                            />
                            <div>
                              <span className="font-bold text-brand-text line-clamp-1">{p.name}</span>
                              <span className="text-[10px] text-brand-muted font-mono">{p.sku}</span>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 text-brand-muted font-semibold">
                          {p.brand?.name || "SOLE ARCHIVE"}
                        </td>

                        <td className="py-3 px-4 font-bold text-brand-text">
                          {formatPrice(p.regularPrice || p.price)}
                        </td>

                        <td className="py-3 px-4 font-bold">
                          {p.salePrice ? (
                            <span className="text-rose-500 font-extrabold">{formatPrice(p.salePrice)}</span>
                          ) : (
                            <span className="text-brand-muted">—</span>
                          )}
                        </td>

                        <td className="py-3 px-4">
                          {p.discountPercentage > 0 ? (
                            <span className="bg-rose-600/10 text-rose-500 border border-rose-500/20 px-2 py-0.5 rounded-full font-extrabold text-[10px]">
                              {p.discountPercentage}% OFF
                            </span>
                          ) : (
                            <span className="text-brand-muted">—</span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-[11px] text-brand-muted">
                          {p.saleStart || p.saleEnd ? (
                            <div>
                              {p.saleStart && (
                                <div>Starts: {new Date(p.saleStart).toLocaleDateString()}</div>
                              )}
                              {p.saleEnd && (
                                <div>Ends: {new Date(p.saleEnd).toLocaleDateString()}</div>
                              )}
                            </div>
                          ) : p.salePrice ? (
                            <span>Permanent / Continuous</span>
                          ) : (
                            <span>—</span>
                          )}
                        </td>

                        <td className="py-3 px-4">
                          {p.saleStatus === "ACTIVE" && (
                            <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold text-[10px] uppercase">
                              Active Live
                            </span>
                          )}
                          {p.saleStatus === "SCHEDULED" && (
                            <span className="bg-blue-500/10 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full font-bold text-[10px] uppercase">
                              Scheduled
                            </span>
                          )}
                          {p.saleStatus === "EXPIRED" && (
                            <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold text-[10px] uppercase">
                              Auto-Expired
                            </span>
                          )}
                          {p.saleStatus === "NO_SALE" && (
                            <span className="bg-brand-dark text-brand-muted px-2 py-0.5 rounded-full font-semibold text-[10px]">
                              Regular
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right space-x-1.5">
                          <button
                            onClick={() => handleQuick24HourFlashSale(p)}
                            className="bg-amber-500/10 hover:bg-amber-500 hover:text-black border border-amber-500/30 text-amber-400 p-2 rounded-lg transition-colors inline-flex items-center gap-1 font-bold text-[11px]"
                            title="Start 24-Hour Flash Sale immediately"
                          >
                            ⚡ 24h Flash
                          </button>
                          <button
                            onClick={() => handleOpenEditModal(p)}
                            className="bg-brand-dark hover:bg-brand-500 hover:text-black border border-brand-border text-brand-text p-2 rounded-lg transition-colors inline-flex items-center gap-1 font-semibold text-[11px]"
                            title="Edit / Set Sale"
                          >
                            <Edit3 size={13} /> Edit
                          </button>
                          {p.isSale && (
                            <button
                              onClick={() => handleCancelSale(p)}
                              className="bg-rose-500/10 hover:bg-rose-500 hover:text-white border border-rose-500/20 text-rose-500 p-2 rounded-lg transition-colors inline-flex items-center"
                              title="Cancel / Revert Sale"
                            >
                              <XCircle size={13} />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Edit Sale Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-brand-card border border-brand-border rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-5 animate-scale-up">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <div>
                <span className="text-brand-500 text-[10px] font-bold uppercase tracking-widest">
                  PROMOTION CONFIGURATOR
                </span>
                <h3 className="font-display font-bold text-xl text-brand-text uppercase">
                  MANAGE SALE: {selectedProduct.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedProduct(null)}
                className="text-brand-muted hover:text-brand-text p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSale} className="space-y-4 text-xs">
              <div className="bg-brand-dark p-3 rounded-xl border border-brand-border flex items-center justify-between">
                <span className="text-brand-muted">Regular Price:</span>
                <span className="font-extrabold text-brand-text">
                  {formatPrice(selectedProduct.regularPrice || selectedProduct.price)}
                </span>
              </div>

              {/* 24-Hour Flash Sale Preset Button */}
              <button
                type="button"
                onClick={handleApply24HourPreset}
                className="w-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-400 font-bold p-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
              >
                ⚡ Quick Preset: Exactly 24 Hours From Now
              </button>

              <div>
                <label className="block text-brand-text font-bold uppercase mb-1">
                  Sale Price (PKR) *
                </label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 38000"
                  value={salePrice}
                  onChange={(e) => setSalePrice(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text font-bold rounded-xl p-3 focus:outline-none focus:border-brand-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-brand-text font-bold uppercase mb-1 flex items-center gap-1">
                  <Calendar size={13} /> Sale Starts (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={saleStart}
                  onChange={(e) => setSaleStart(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3 focus:outline-none focus:border-brand-500"
                />
                <span className="text-[10px] text-brand-muted mt-0.5 block">
                  Leave empty to start immediately
                </span>
              </div>

              <div>
                <label className="block text-brand-text font-bold uppercase mb-1 flex items-center gap-1">
                  <Calendar size={13} /> Sale Ends (Auto-Revert Expiration)
                </label>
                <input
                  type="datetime-local"
                  value={saleEnd}
                  onChange={(e) => setSaleEnd(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3 focus:outline-none focus:border-brand-500"
                />
                <span className="text-[10px] text-brand-muted mt-0.5 block">
                  Product will automatically restore regular price when this date passes!
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-brand-border">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="px-4 py-2.5 rounded-xl border border-brand-border text-brand-muted hover:text-brand-text font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-black px-6 py-2.5 rounded-xl font-extrabold uppercase tracking-wide transition-all shadow-md flex items-center gap-1.5"
                >
                  <CheckCircle2 size={15} /> {isSaving ? "Saving..." : "Save Sale Schedule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
