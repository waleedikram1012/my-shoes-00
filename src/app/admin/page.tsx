"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { formatPrice } from "@/lib/utils";
import {
  Package,
  Users,
  ShoppingCart,
  DollarSign,
  AlertTriangle,
  Clock,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [recentCustomers, setRecentCustomers] = useState<any[]>([]);
  const [lowStockVariants, setLowStockVariants] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/analytics").then((res) => res.json()),
      fetch("/api/admin/customers").then((res) => res.json()).catch(() => ({ customers: [] })),
    ])
      .then(([analyticsData, customersData]) => {
        setStats(analyticsData.stats);
        setRecentOrders(analyticsData.recentOrders || []);
        setLowStockVariants(analyticsData.lowStockVariants || []);
        setRecentCustomers((customersData.customers || []).slice(0, 5));
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-brand-dark flex">
      <AdminSidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-6">
          <div>
            <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">
              ADMIN CONTROL CENTER
            </span>
            <h1 className="font-display font-extrabold text-3xl text-brand-text uppercase tracking-wider mt-0.5">
              STORE ANALYTICS & METRICS
            </h1>
          </div>
          <Link
            href="/admin/products/new"
            className="bg-brand-500 hover:bg-brand-600 text-black font-extrabold text-xs uppercase px-5 py-3 rounded-xl transition-all shadow-lg acid-glow inline-flex items-center gap-2"
          >
            + ADD NEW PRODUCT
          </Link>
        </div>

        {/* Metric Cards */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-32 bg-brand-card animate-pulse rounded-2xl border border-brand-border" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-brand-card border border-brand-border p-6 rounded-2xl space-y-2 acid-glow">
              <div className="flex items-center justify-between text-brand-500">
                <DollarSign size={24} />
                <span className="text-2xl font-extrabold text-brand-text">{formatPrice(stats?.totalRevenue || 0)}</span>
              </div>
              <p className="text-xs font-bold text-brand-muted uppercase">Total Revenue (Gross)</p>
            </div>

            <div className="bg-brand-card border border-brand-border p-6 rounded-2xl space-y-2">
              <div className="flex items-center justify-between text-blue-500">
                <ShoppingCart size={24} />
                <span className="text-2xl font-extrabold text-brand-text">{stats?.totalOrders || 0}</span>
              </div>
              <p className="text-xs font-bold text-brand-muted uppercase">Total Orders Received</p>
            </div>

            <div className="bg-brand-card border border-brand-border p-6 rounded-2xl space-y-2">
              <div className="flex items-center justify-between text-amber-500">
                <Clock size={24} />
                <span className="text-2xl font-extrabold text-brand-text">{stats?.pendingOrders || 0}</span>
              </div>
              <p className="text-xs font-bold text-brand-muted uppercase">Pending Orders</p>
            </div>

            <div className="bg-brand-card border border-brand-border p-6 rounded-2xl space-y-2">
              <div className="flex items-center justify-between text-rose-500">
                <AlertTriangle size={24} />
                <span className="text-2xl font-extrabold text-brand-text">{stats?.lowStockCount || 0}</span>
              </div>
              <p className="text-xs font-bold text-brand-muted uppercase">Low Stock Alerts (&le; 3)</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Recent Orders */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-brand-border pb-4">
              <h3 className="font-display font-bold text-brand-text uppercase text-base tracking-wide">
                RECENT CUSTOMER ORDERS
              </h3>
              <Link href="/admin/orders" className="text-xs text-brand-500 font-bold hover:underline">
                MANAGE ORDERS
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <p className="text-xs text-brand-muted py-4">No recent orders found.</p>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-brand-dark border border-brand-border p-4 rounded-xl flex items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <p className="font-bold text-brand-text">#{ord.orderNumber}</p>
                      <p className="text-[10px] text-brand-muted">{ord.customerName} • {ord.paymentMethod}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-brand-500 block">{formatPrice(ord.total)}</span>
                      <span className="text-[10px] uppercase font-bold text-brand-muted">{ord.orderStatus}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Low Stock Alerts Matrix */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-brand-border pb-4">
              <h3 className="font-display font-bold text-amber-500 uppercase text-base tracking-wide flex items-center gap-2">
                <AlertTriangle size={18} /> LOW STOCK ALERT MATRIX
              </h3>
              <Link href="/admin/inventory" className="text-xs text-brand-500 font-bold hover:underline">
                UPDATE INVENTORY
              </Link>
            </div>

            {lowStockVariants.length === 0 ? (
              <p className="text-xs text-brand-muted py-4">All product sizes and variants are sufficiently stocked!</p>
            ) : (
              <div className="space-y-3">
                {lowStockVariants.map((v) => (
                  <div
                    key={v.id}
                    className="bg-brand-dark border border-amber-500/30 p-3.5 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-brand-text">{v.product?.name}</p>
                      <p className="text-[10px] text-brand-muted">
                        Color: {v.color} • Size: {v.size}
                      </p>
                    </div>
                    <span className="bg-rose-500/20 text-rose-500 border border-rose-500/40 text-xs font-bold px-3 py-1 rounded-lg">
                      Stock: {v.stock}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* New Registered Customers Section */}
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-brand-border pb-4">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-brand-500 animate-pulse" />
              <h3 className="font-display font-bold text-brand-text uppercase text-base tracking-wide">
                NEW REGISTERED CUSTOMERS
              </h3>
            </div>
            <Link href="/admin/customers" className="text-xs text-brand-500 font-bold hover:underline">
              VIEW ALL CUSTOMERS &rarr;
            </Link>
          </div>

          {recentCustomers.length === 0 ? (
            <p className="text-xs text-brand-muted py-4">No recent customer registrations.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentCustomers.map((c) => (
                <div
                  key={c.id}
                  className="bg-brand-dark border border-brand-border p-4 rounded-xl space-y-2 text-xs hover:border-brand-500/50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-brand-500 text-black font-extrabold flex items-center justify-center text-xs uppercase">
                        {c.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-brand-text text-sm line-clamp-1">{c.name}</p>
                        <p className="text-[10px] text-brand-muted font-mono truncate">{c.email}</p>
                      </div>
                    </div>
                    <span className="bg-emerald-500/20 text-emerald-500 border border-emerald-500/40 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">
                      NEW
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-brand-muted border-t border-brand-border/60 pt-2">
                    <span>Joined: {new Date(c.registeredAt).toLocaleDateString()}</span>
                    <span className="font-bold text-brand-500">{c.orderCount} orders</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
