"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { Flame, ArrowRight, ShoppingBag } from "lucide-react";

export default function SalePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products?isSale=true")
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="border-b border-brand-border pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-rose-500 font-bold text-xs uppercase tracking-widest flex items-center gap-1.5">
              <Flame size={14} className="fill-rose-500" /> LIMITED-TIME CLEARANCE
            </span>
            <h1 className="font-display font-extrabold text-4xl text-brand-text uppercase tracking-wider mt-1">
              CURRENT LIVE DEALS & SALES
            </h1>
            <p className="text-xs text-brand-muted mt-1">
              Grab authentic footwear at limited-time promotional pricing. Automatically restored to regular price upon expiration.
            </p>
          </div>

          <Link
            href="/shop"
            className="text-xs font-bold text-brand-muted hover:text-brand-500 uppercase flex items-center gap-1 transition-colors"
          >
            VIEW FULL STORE CATALOG <ArrowRight size={15} />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 bg-brand-card animate-pulse rounded-2xl border border-brand-border" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-brand-card border border-brand-border rounded-3xl p-12 text-center max-w-md mx-auto my-12 space-y-4 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center mx-auto">
              <Flame size={32} />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-brand-text uppercase">NO ACTIVE SALES CURRENTLY</h3>
              <p className="text-xs text-brand-muted">
                All previous clearance promotions have expired. Check back soon or browse our fresh new drops!
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-black px-6 py-3 rounded-xl font-bold text-xs uppercase transition-colors shadow-sm"
            >
              <ShoppingBag size={15} /> Browse All Footwear
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((prod, idx) => (
              <ProductCard key={prod.id} product={prod} priority={idx === 0} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
