"use client";

import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { Ticket, Plus } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState("PERCENTAGE");
  const [discountAmount, setDiscountAmount] = useState("");
  const [minOrderAmount, setMinOrderAmount] = useState("0");

  const fetchCoupons = async () => {
    try {
      const res = await fetch("/api/admin/coupons");
      const data = await res.json();
      setCoupons(data.coupons || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !discountAmount) return;

    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          discountType,
          discountAmount,
          minOrderAmount,
        }),
      });
      if (res.ok) {
        toast.success("Coupon created!");
        setCode("");
        setDiscountAmount("");
        fetchCoupons();
      }
    } catch (e) {
      toast.error("Failed to create coupon");
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark flex">
      <AdminSidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <div className="border-b border-brand-border pb-6">
          <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">
            PROMOTIONAL OFFERS
          </span>
          <h1 className="font-display font-extrabold text-3xl text-white uppercase tracking-wider mt-0.5">
            DISCOUNT COUPONS ({coupons.length})
          </h1>
        </div>

        {/* Create Coupon Form */}
        <form onSubmit={handleCreateCoupon} className="bg-brand-card border border-brand-border p-6 rounded-2xl space-y-4 max-w-2xl text-xs">
          <h3 className="font-bold text-white uppercase text-sm">Create New Promo Coupon</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-300 font-bold uppercase mb-1">Coupon Code</label>
              <input
                type="text"
                required
                placeholder="e.g. SUMMER15"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full bg-brand-dark border border-brand-border text-white p-3 rounded-xl uppercase font-bold"
              />
            </div>

            <div>
              <label className="block text-gray-300 font-bold uppercase mb-1">Discount Type</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
                className="w-full bg-brand-dark border border-brand-border text-white p-3 rounded-xl"
              >
                <option value="PERCENTAGE">PERCENTAGE (%)</option>
                <option value="FIXED">FIXED AMOUNT (PKR)</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-300 font-bold uppercase mb-1">Discount Value</label>
              <input
                type="number"
                required
                placeholder="15"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(e.target.value)}
                className="w-full bg-brand-dark border border-brand-border text-white p-3 rounded-xl font-bold"
              />
            </div>

            <div>
              <label className="block text-gray-300 font-bold uppercase mb-1">Min Order Amount (PKR)</label>
              <input
                type="number"
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value)}
                className="w-full bg-brand-dark border border-brand-border text-white p-3 rounded-xl"
              />
            </div>
          </div>

          <button
            type="submit"
            className="bg-brand-500 hover:bg-brand-600 text-black font-bold uppercase py-3 px-6 rounded-xl transition-colors"
          >
            CREATE COUPON
          </button>
        </form>

        {/* Existing Coupons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {coupons.map((c) => (
            <div key={c.id} className="bg-brand-card border border-brand-border p-6 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-brand-500 text-lg uppercase tracking-wider">{c.code}</span>
                <span className="bg-emerald-500/20 text-emerald-400 text-xs font-bold px-2.5 py-0.5 rounded">
                  ACTIVE
                </span>
              </div>
              <p className="text-xs text-white font-bold">
                {c.discountType === "PERCENTAGE" ? `${c.discountAmount}% OFF` : `Rs. ${c.discountAmount} OFF`}
              </p>
              <p className="text-[10px] text-gray-400">Min Order: Rs. {c.minOrderAmount} • Used {c.timesUsed} times</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
