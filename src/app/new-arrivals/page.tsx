"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";

export default function NewArrivalsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products?isNewArrival=true")
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="border-b border-brand-border pb-6 mb-8">
          <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">JUST DROPPED</span>
          <h1 className="font-display font-extrabold text-4xl text-brand-text uppercase tracking-wider mt-1">
            NEW ARRIVALS 2026
          </h1>
          <p className="text-xs text-brand-muted mt-1">
            The latest sneaker releases, limited drops, and freshly stocked shoes directly in our store.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 bg-brand-card animate-pulse rounded-2xl border border-brand-border" />
            ))}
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
