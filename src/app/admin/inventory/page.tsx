"use client";

import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { Boxes } from "lucide-react";

export default function AdminInventoryPage() {
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/admin/products")
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []));
  }, []);

  return (
    <div className="min-h-screen bg-brand-dark flex">
      <AdminSidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <div className="border-b border-brand-border pb-6">
          <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">
            STOCK MATRIX
          </span>
          <h1 className="font-display font-extrabold text-3xl text-white uppercase tracking-wider mt-0.5">
            INVENTORY STOCK BY VARIANT
          </h1>
        </div>

        <div className="space-y-6">
          {products.map((p) => (
            <div key={p.id} className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-brand-border pb-3">
                <div>
                  <h3 className="font-bold text-white text-base">{p.name}</h3>
                  <p className="text-xs text-gray-400">SKU: {p.sku} • {p.brand?.name}</p>
                </div>
                <span className="bg-brand-dark border border-brand-border px-3 py-1 rounded-lg text-xs font-bold text-brand-500">
                  Total Variants: {p.variants?.length || 0}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs">
                {p.variants?.map((v: any) => (
                  <div key={v.id} className="bg-brand-dark border border-brand-border p-3 rounded-xl space-y-1">
                    <p className="font-bold text-white truncate">{v.color}</p>
                    <p className="text-[10px] text-gray-400">Size: US {v.size}</p>
                    <p className={`font-extrabold ${v.stock <= 3 ? "text-rose-400" : "text-emerald-400"}`}>
                      Stock: {v.stock}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
