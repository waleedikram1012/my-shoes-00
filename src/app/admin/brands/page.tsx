"use client";

import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { Award } from "lucide-react";

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/brands")
      .then((res) => res.json())
      .then((data) => setBrands(data.brands || []));
  }, []);

  return (
    <div className="min-h-screen bg-brand-dark flex">
      <AdminSidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <div className="border-b border-brand-border pb-6">
          <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">
            AUTHORIZED BRANDS
          </span>
          <h1 className="font-display font-extrabold text-3xl text-white uppercase tracking-wider mt-0.5">
            PARTNER BRANDS ({brands.length})
          </h1>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {brands.map((b) => (
            <div key={b.id} className="bg-brand-card border border-brand-border p-6 rounded-2xl text-center space-y-2">
              <Award className="mx-auto text-brand-500" size={32} />
              <h3 className="font-bold text-white text-lg">{b.name}</h3>
              <p className="text-xs text-gray-400 font-mono">Slug: {b.slug}</p>
              <span className="inline-block bg-brand-dark px-3 py-1 rounded-full text-[10px] text-gray-300 font-bold border border-brand-border">
                {b._count?.products || 0} Products
              </span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
