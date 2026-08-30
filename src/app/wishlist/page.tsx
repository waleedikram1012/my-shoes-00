"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { useWishlist } from "@/context/WishlistContext";
import { Heart, ArrowRight } from "lucide-react";

export default function WishlistPage() {
  const { wishlist } = useWishlist();
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadWishlistProducts() {
      if (wishlist.length === 0) {
        setProducts([]);
        setIsLoading(false);
        return;
      }
      try {
        const fetchedProds: any[] = [];
        for (const id of wishlist) {
          const res = await fetch(`/api/products?limit=50`);
          const data = await res.json();
          const found = (data.products || []).find((p: any) => p.id === id);
          if (found) fetchedProds.push(found);
        }
        setProducts(fetchedProds);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }

    loadWishlistProducts();
  }, [wishlist]);

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-8">
        <div className="border-b border-brand-border pb-4">
          <h1 className="font-display font-extrabold text-3xl text-white uppercase tracking-wider flex items-center gap-2">
            MY WISHLIST ({wishlist.length})
          </h1>
        </div>

        {wishlist.length === 0 ? (
          <div className="bg-brand-card border border-brand-border rounded-3xl p-12 text-center space-y-4 max-w-md mx-auto my-12">
            <div className="w-16 h-16 bg-brand-dark rounded-full flex items-center justify-center mx-auto text-rose-500">
              <Heart size={32} />
            </div>
            <h3 className="text-lg font-bold text-white uppercase">YOUR WISHLIST IS EMPTY</h3>
            <p className="text-xs text-gray-400">
              Save your favorite sneakers and limited drops to view them anytime.
            </p>
            <Link
              href="/shop"
              className="bg-brand-500 text-black font-bold uppercase text-xs px-6 py-3 rounded-xl hover:bg-brand-600 transition-colors inline-flex items-center gap-2"
            >
              BROWSE STORE <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
