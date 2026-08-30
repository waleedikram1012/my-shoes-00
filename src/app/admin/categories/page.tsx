"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { Layers, ArrowRight, Package } from "lucide-react";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories || []))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-brand-dark flex">
      <AdminSidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto max-w-7xl">
        <div className="border-b border-brand-border pb-6">
          <span className="text-brand-500 font-bold text-xs uppercase tracking-widest flex items-center gap-1.5">
            <Layers size={15} /> CATALOG TAXONOMY
          </span>
          <h1 className="font-display font-extrabold text-3xl text-brand-text uppercase tracking-wider mt-0.5">
            ALL PRODUCT CATEGORIES ({categories.length})
          </h1>
          <p className="text-xs text-brand-muted mt-1">
            Every category listed below is actively populated with shoe products.
          </p>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-xs text-brand-muted">Loading category catalog...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="bg-brand-card border border-brand-border p-6 rounded-2xl space-y-3 acid-glow shadow-sm flex flex-col justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-brand-text text-base uppercase">{cat.name}</h3>
                    <span className="bg-brand-500/15 text-brand-500 border border-brand-500/30 text-xs font-black px-2.5 py-0.5 rounded-full">
                      {cat._count?.products || 0} Shoes
                    </span>
                  </div>
                  <p className="text-xs text-brand-muted font-mono">Slug: /{cat.slug}</p>
                </div>

                <div className="pt-2 border-t border-brand-border/60 flex items-center justify-between">
                  <Link
                    href={`/shop?category=${cat.slug}`}
                    className="text-xs font-bold text-brand-500 hover:underline inline-flex items-center gap-1"
                  >
                    View in Shop <ArrowRight size={13} />
                  </Link>

                  <Link
                    href={`/admin/products?category=${cat.slug}`}
                    className="text-[11px] text-brand-muted hover:text-brand-text inline-flex items-center gap-1"
                  >
                    <Package size={13} /> Manage Products
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
