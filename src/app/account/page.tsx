"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { formatPrice } from "@/lib/utils";
import { ShoppingBag, Heart, ShieldAlert, User as UserIcon, Package, LogOut } from "lucide-react";

export default function AccountDashboardPage() {
  const router = useRouter();
  const { user, logout, isLoading } = useAuth();
  const { wishlistCount } = useWishlist();

  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      fetch("/api/orders")
        .then((res) => res.json())
        .then((data) => setOrders(data.orders || []))
        .catch(console.error);
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-brand-dark flex flex-col justify-center items-center text-white">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-8">
        {/* Welcome Header */}
        <div className="bg-brand-card border border-brand-border rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 acid-glow">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-16 h-16 rounded-full bg-brand-500 text-black font-extrabold text-2xl flex items-center justify-center uppercase shadow">
              {user.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <h1 className="font-display font-extrabold text-2xl text-brand-text uppercase tracking-wide">
                  WELCOME BACK, {user.name}
                </h1>
                {user.role === "ADMIN" && (
                  <span className="bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[10px] font-bold px-2.5 py-0.5 rounded">
                    ADMIN
                  </span>
                )}
              </div>
              <p className="text-xs text-brand-muted">{user.email} • Member since 2026</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="bg-amber-500 text-black font-bold text-xs uppercase px-5 py-3 rounded-xl hover:bg-amber-600 transition-colors flex items-center gap-2"
              >
                <ShieldAlert size={16} /> ADMIN DASHBOARD
              </Link>
            )}
            <button
              onClick={logout}
              className="bg-brand-card border border-brand-border text-brand-text hover:text-rose-500 font-bold text-xs uppercase px-5 py-3 rounded-xl transition-colors flex items-center gap-2 shadow-xs"
            >
              <LogOut size={16} /> LOGOUT
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-brand-card border border-brand-border p-6 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-brand-500">
              <Package size={24} />
              <span className="text-2xl font-extrabold text-brand-text">{orders.length}</span>
            </div>
            <p className="text-xs font-bold text-brand-muted uppercase">Total Orders Placed</p>
          </div>

          <div className="bg-brand-card border border-brand-border p-6 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-rose-500">
              <Heart size={24} />
              <span className="text-2xl font-extrabold text-brand-text">{wishlistCount}</span>
            </div>
            <p className="text-xs font-bold text-brand-muted uppercase">Saved Wishlist Shoes</p>
          </div>

          <div className="bg-brand-card border border-brand-border p-6 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-emerald-500">
              <ShoppingBag size={24} />
              <span className="text-2xl font-extrabold text-brand-text">
                {orders.filter((o) => o.orderStatus === "PENDING" || o.orderStatus === "PROCESSING").length}
              </span>
            </div>
            <p className="text-xs font-bold text-brand-muted uppercase">Active Orders In Delivery</p>
          </div>
        </div>

        {/* Recent Orders List */}
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-brand-border pb-4">
            <h3 className="font-display font-bold text-brand-text uppercase text-base tracking-wide">
              RECENT ORDERS
            </h3>
            <Link href="/account/orders" className="text-xs text-brand-500 font-bold hover:underline">
              VIEW ALL ORDERS
            </Link>
          </div>

          {orders.length === 0 ? (
            <p className="text-xs text-brand-muted py-4">You haven&apos;t placed any orders yet.</p>
          ) : (
            <div className="space-y-3">
              {orders.slice(0, 3).map((ord) => (
                <div
                  key={ord.id}
                  className="bg-brand-dark border border-brand-border p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div>
                    <span className="font-bold text-brand-text text-sm">#{ord.orderNumber}</span>
                    <p className="text-[10px] text-brand-muted">
                      {new Date(ord.createdAt).toLocaleDateString()} • {ord.items?.length || 0} Items
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="bg-brand-500/10 text-brand-500 text-xs font-bold px-3 py-1 rounded-full uppercase border border-brand-500/20">
                      {ord.orderStatus}
                    </span>
                    <span className="font-extrabold text-brand-text text-sm">{formatPrice(ord.total)}</span>
                    <Link
                      href={`/account/orders/${ord.id}`}
                      className="bg-brand-card hover:bg-brand-border border border-brand-border text-brand-text text-xs font-bold px-4 py-2 rounded-xl"
                    >
                      TRACK
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
