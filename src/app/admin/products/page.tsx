"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { formatPrice, cleanImageUrls } from "@/lib/utils";
import { Package, Plus, Search, Edit3, Trash2, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminProductsListPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/products?search=${encodeURIComponent(search)}`);
      const data = await res.json();
      setProducts(data.products || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search]);

  const handleTogglePublish = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !currentStatus }),
      });
      if (res.ok) {
        toast.success(`Product ${!currentStatus ? "published" : "unpublished"}`);
        fetchProducts();
      }
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Product deleted successfully");
        fetchProducts();
      }
    } catch (err) {
      toast.error("Failed to delete product");
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark flex">
      <AdminSidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-6">
          <div>
            <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">
              INVENTORY CATALOG
            </span>
            <h1 className="font-display font-extrabold text-3xl text-brand-text uppercase tracking-wider mt-0.5">
              ALL STORE PRODUCTS ({products.length})
            </h1>
          </div>
          <Link
            href="/admin/products/new"
            className="bg-brand-500 hover:bg-brand-600 text-black font-extrabold text-xs uppercase px-5 py-3 rounded-xl transition-all shadow-lg acid-glow inline-flex items-center gap-2"
          >
            <Plus size={18} /> ADD NEW PRODUCT
          </Link>
        </div>

        {/* Search */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search by title or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-brand-card text-brand-text placeholder-brand-muted text-xs border border-brand-border rounded-xl py-3 pl-4 pr-10 focus:outline-none focus:border-brand-500"
            />
            <Search size={16} className="absolute right-3 top-3.5 text-brand-muted" />
          </div>
        </div>

        {/* Table */}
        <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-brand-text border-collapse">
              <thead>
                <tr className="border-b border-brand-border bg-brand-dark/50 text-brand-500 font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-4">SKU</th>
                  <th className="py-3.5 px-4">Brand / Category</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Variants & Stock</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/40">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-brand-muted">
                      Loading products...
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-brand-muted">
                      No products found. Click &quot;Add New Product&quot; to create one.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => {
                    const images = cleanImageUrls(p.images);
                    const totalStock = (p.variants || []).reduce((acc: number, v: any) => acc + v.stock, 0);

                    return (
                      <tr key={p.id} className="hover:bg-brand-border/20 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="relative w-12 h-12 bg-brand-dark rounded-lg overflow-hidden shrink-0 border border-brand-border">
                              <Image
                                src={images[0]}
                                alt={p.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <Link
                                href={`/product/${p.slug}`}
                                target="_blank"
                                className="font-bold text-brand-text hover:text-brand-500 transition-colors line-clamp-1"
                              >
                                {p.name}
                              </Link>
                              <span className="text-[10px] text-brand-muted">{p.gender}</span>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 font-mono text-brand-text font-bold">{p.sku}</td>

                        <td className="py-3 px-4">
                          <span className="font-bold text-brand-text block">{p.brand?.name}</span>
                          <span className="text-[10px] text-brand-muted">{p.category?.name}</span>
                        </td>

                        <td className="py-3 px-4 font-bold text-brand-text">{formatPrice(p.price)}</td>

                        <td className="py-3 px-4">
                          <span
                            className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                              totalStock > 0 ? "bg-emerald-500/20 text-emerald-500" : "bg-rose-500/20 text-rose-500"
                            }`}
                          >
                            {totalStock} units ({p.variants?.length || 0} vars)
                          </span>
                        </td>

                        <td className="py-3 px-4">
                          <button
                            onClick={() => handleTogglePublish(p.id, p.isPublished)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase flex items-center gap-1 border ${
                              p.isPublished
                                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                                : "bg-brand-muted/10 text-brand-muted border-brand-muted/30"
                            }`}
                          >
                            {p.isPublished ? <Eye size={12} /> : <EyeOff size={12} />}
                            {p.isPublished ? "PUBLISHED" : "DRAFT"}
                          </button>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/admin/products/${p.id}/edit`}
                              className="p-1.5 text-brand-muted hover:text-brand-500 hover:bg-brand-dark rounded-lg transition-all"
                              title="Edit Product"
                            >
                              <Edit3 size={16} />
                            </Link>
                            <button
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              className="p-1.5 text-gray-400 hover:text-rose-500 hover:bg-brand-dark rounded-lg transition-all"
                              title="Delete Product"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
