"use client";

import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { formatPrice } from "@/lib/utils";
import { ShoppingCart, CheckCircle, Truck, Package, Clock, Eye, MessageSquare } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const fetchAdminOrders = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/orders?status=${filterStatus}`);
      const data = await res.json();
      setOrders(data.orders || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminOrders();
  }, [filterStatus]);

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderStatus: newStatus,
          note: `Admin updated order status to ${newStatus}`,
        }),
      });
      if (res.ok) {
        toast.success(`Order #${orderId} status updated to ${newStatus}`);
        fetchAdminOrders();
      }
    } catch (err) {
      toast.error("Failed to update order status");
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark flex">
      <AdminSidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-6">
          <div>
            <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">
              ORDER MANAGEMENT
            </span>
            <h1 className="font-display font-extrabold text-3xl text-brand-text uppercase tracking-wider mt-0.5">
              CUSTOMER ORDERS ({orders.length})
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {["", "PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  filterStatus === st
                    ? "bg-brand-500 text-black border-brand-500 shadow-md"
                    : "bg-brand-card text-brand-text border-brand-border hover:border-brand-500"
                }`}
              >
                {st === "" ? "ALL" : st}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-brand-text border-collapse">
              <thead>
                <tr className="border-b border-brand-border bg-brand-dark/50 text-brand-500 font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4">Order #</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Total</th>
                  <th className="py-3.5 px-4">Payment</th>
                  <th className="py-3.5 px-4">Status Timeline</th>
                  <th className="py-3.5 px-4 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/40">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-brand-muted">
                      Loading orders...
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-brand-muted">
                      No orders found under selected filter.
                    </td>
                  </tr>
                ) : (
                  orders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-brand-border/20 transition-colors">
                      <td className="py-3 px-4 font-bold text-brand-text font-mono">#{ord.orderNumber}</td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-brand-text block">{ord.customerName}</span>
                        <span className="text-[10px] text-brand-muted">{ord.customerEmail} • {ord.customerPhone}</span>
                      </td>
                      <td className="py-3 px-4 font-extrabold text-brand-text">{formatPrice(ord.total)}</td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-brand-text block">{ord.paymentMethod}</span>
                        <span className="text-[10px] uppercase font-bold text-brand-500">{ord.paymentStatus}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="bg-brand-500/20 text-brand-500 font-extrabold text-[10px] uppercase px-3 py-1 rounded-full border border-brand-500/30">
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <select
                          value={ord.orderStatus}
                          onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                          className="bg-brand-dark border border-brand-border text-brand-text text-xs font-bold rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-brand-500"
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="CONFIRMED">CONFIRMED</option>
                          <option value="PROCESSING">PROCESSING</option>
                          <option value="SHIPPED">SHIPPED</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
