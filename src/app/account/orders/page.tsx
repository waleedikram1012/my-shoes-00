"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { formatPrice } from "@/lib/utils";
import { Package, ArrowRight } from "lucide-react";

export default function CustomerOrdersHistoryPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((res) => res.json())
      .then((data) => setOrders(data.orders || []))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const filteredOrders = orders.filter((o) => {
    if (filterStatus === "ALL") return true;
    return o.orderStatus === filterStatus;
  });

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-8">
        <div className="border-b border-brand-border pb-4">
          <h1 className="font-display font-extrabold text-3xl text-white uppercase tracking-wider">
            MY ORDER HISTORY ({orders.length})
          </h1>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {["ALL", "PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                filterStatus === st
                  ? "bg-brand-500 text-black border-brand-500 shadow-md"
                  : "bg-brand-card text-gray-300 border-brand-border hover:border-gray-500"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-24 bg-brand-card animate-pulse rounded-2xl border border-brand-border" />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-brand-card border border-brand-border rounded-3xl p-12 text-center space-y-4 max-w-md mx-auto my-12">
            <div className="w-16 h-16 bg-brand-dark rounded-full flex items-center justify-center mx-auto text-gray-500">
              <Package size={32} />
            </div>
            <h3 className="text-lg font-bold text-white uppercase">NO ORDERS FOUND</h3>
            <p className="text-xs text-gray-400">
              You don&apos;t have any orders under status &quot;{filterStatus}&quot;.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-brand-card border border-brand-border rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-white text-base">#{ord.orderNumber}</span>
                    <span className="bg-brand-500/20 text-brand-500 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border border-brand-500/30">
                      {ord.orderStatus}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">
                    Placed on {new Date(ord.createdAt).toLocaleDateString()} • {ord.items?.length || 0} Item(s)
                  </p>
                </div>

                <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 border-brand-border pt-3 sm:pt-0">
                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 uppercase font-bold block">Total Amount</span>
                    <span className="font-extrabold text-white text-base">{formatPrice(ord.total)}</span>
                  </div>

                  <Link
                    href={`/account/orders/${ord.id}`}
                    className="bg-brand-500 hover:bg-brand-600 text-black font-bold text-xs uppercase px-5 py-3 rounded-xl transition-all shadow-md flex items-center gap-1.5"
                  >
                    TRACK ORDER <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
