"use client";

import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { Users, Search, RefreshCw, ShoppingBag, ShieldCheck, Mail, Phone, Calendar } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const fetchCustomers = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/customers");
      const data = await res.json();
      if (res.ok) {
        setCustomers(data.customers || []);
      } else {
        toast.error(data.error || "Failed to load customers");
      }
    } catch (err) {
      toast.error("Network error fetching customer list");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone && c.phone.includes(search))
  );

  return (
    <div className="min-h-screen bg-brand-dark flex">
      <AdminSidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-6">
          <div>
            <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">
              REGISTERED CUSTOMER BASE
            </span>
            <h1 className="font-display font-extrabold text-3xl text-white uppercase tracking-wider mt-0.5">
              CUSTOMER ACCOUNTS ({customers.length})
            </h1>
          </div>

          <button
            onClick={fetchCustomers}
            disabled={isLoading}
            className="self-start sm:self-auto bg-brand-card hover:bg-brand-border text-white border border-brand-border px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
          >
            <RefreshCw size={14} className={isLoading ? "animate-spin text-brand-500" : ""} />
            Refresh Customers
          </button>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <input
            type="text"
            placeholder="Search by customer name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-brand-card text-xs text-white border border-brand-border rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-brand-500 transition-all"
          />
          <Search size={16} className="absolute left-3.5 top-3.5 text-gray-400" />
        </div>

        {/* Customers Table */}
        <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden shadow-xl text-xs">
          <table className="w-full text-left text-gray-300 border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-dark/50 text-brand-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-4 px-5">Customer</th>
                <th className="py-4 px-5">Contact Details</th>
                <th className="py-4 px-5">Orders Placed</th>
                <th className="py-4 px-5">Status</th>
                <th className="py-4 px-5">Registration Date / Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/40">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-400">
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw size={16} className="animate-spin text-brand-500" />
                      <span>Loading registered customers...</span>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-400">
                    No customers found matching &quot;{search}&quot;.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-brand-border/20 transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-brand-500 text-black font-extrabold flex items-center justify-center text-xs uppercase shadow">
                          {c.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm">{c.name}</p>
                          <p className="text-[10px] text-gray-400 font-mono">ID: {c.id.slice(0, 8)}...</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-5 space-y-1">
                      <div className="flex items-center gap-1.5 text-gray-300">
                        <Mail size={12} className="text-brand-500" />
                        <span>{c.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-gray-400 text-[11px]">
                        <Phone size={12} />
                        <span>{c.phone}</span>
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      <div className="inline-flex items-center gap-1.5 bg-brand-dark px-3 py-1 rounded-full border border-brand-border font-bold text-white">
                        <ShoppingBag size={12} className="text-brand-500" />
                        <span>{c.orderCount} orders</span>
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        {c.status}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-gray-300 font-mono text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={12} className="text-gray-500" />
                        <span>
                          {new Date(c.registeredAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}{" "}
                          at{" "}
                          {new Date(c.registeredAt).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
