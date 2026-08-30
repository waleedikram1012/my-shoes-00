"use client";

import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { Star, CheckCircle, XCircle } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);

  const fetchReviews = async () => {
    try {
      const res = await fetch("/api/admin/reviews");
      const data = await res.json();
      setReviews(data.reviews || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleToggleApprove = async (reviewId: string, currentStatus: boolean) => {
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId, isApproved: !currentStatus }),
      });
      if (res.ok) {
        toast.success(`Review ${!currentStatus ? "approved" : "rejected"}`);
        fetchReviews();
      }
    } catch (e) {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark flex">
      <AdminSidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <div className="border-b border-brand-border pb-6">
          <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">
            MODERATION QUEUE
          </span>
          <h1 className="font-display font-extrabold text-3xl text-white uppercase tracking-wider mt-0.5">
            CUSTOMER REVIEWS ({reviews.length})
          </h1>
        </div>

        <div className="space-y-4">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-brand-card border border-brand-border p-6 rounded-2xl flex items-start justify-between gap-4 text-xs">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-white text-sm">{rev.userName}</span>
                  <span className="text-gray-400">({rev.user?.email})</span>
                  <div className="flex items-center text-amber-400">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} size={14} className="fill-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="text-gray-300 italic text-sm">&quot;{rev.comment}&quot;</p>
                <p className="text-[10px] text-brand-500 font-bold uppercase">Product: {rev.product?.name}</p>
              </div>

              <button
                onClick={() => handleToggleApprove(rev.id, rev.isApproved)}
                className={`px-4 py-2 rounded-xl text-xs font-bold uppercase flex items-center gap-1.5 transition-all ${
                  rev.isApproved
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                    : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                }`}
              >
                {rev.isApproved ? <CheckCircle size={14} /> : <XCircle size={14} />}
                {rev.isApproved ? "APPROVED" : "REJECTED"}
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
