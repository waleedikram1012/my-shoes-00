"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { formatPrice, extractDirectImageUrl } from "@/lib/utils";
import { CheckCircle2, Clock, Truck, PackageCheck, AlertCircle, ArrowLeft } from "lucide-react";

export default function OrderTrackingPage() {
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadOrder() {
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        const data = await res.json();
        if (res.ok) setOrder(data.order);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }

    if (orderId) loadOrder();
  }, [orderId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-dark flex flex-col">
        <Navbar />
        <div className="flex-1 max-w-5xl mx-auto px-4 py-20 w-full animate-pulse text-white">
          Loading order tracking...
        </div>
        <Footer />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center text-white space-y-4">
        <Navbar />
        <h2 className="text-xl font-bold uppercase">ORDER NOT FOUND</h2>
        <Link href="/account/orders" className="bg-brand-500 text-black px-6 py-3 font-bold rounded-xl text-xs">
          BACK TO MY ORDERS
        </Link>
      </div>
    );
  }

  // Parse status history & shipping address
  let history: any[] = [];
  try {
    history = typeof order.statusHistory === "string" ? JSON.parse(order.statusHistory) : order.statusHistory;
  } catch (e) {
    history = [];
  }

  let addressObj: any = {};
  try {
    addressObj = typeof order.shippingAddress === "string" ? JSON.parse(order.shippingAddress) : order.shippingAddress;
  } catch (e) {
    addressObj = {};
  }

  const timelineSteps = [
    { key: "PENDING", label: "Order Placed" },
    { key: "CONFIRMED", label: "Confirmed" },
    { key: "PROCESSING", label: "Processing" },
    { key: "SHIPPED", label: "Shipped" },
    { key: "DELIVERED", label: "Delivered" },
  ];

  const statusOrderIndex: Record<string, number> = {
    PENDING: 0,
    CONFIRMED: 1,
    PROCESSING: 2,
    SHIPPED: 3,
    DELIVERED: 4,
    CANCELLED: -1,
  };

  const currentIndex = statusOrderIndex[order.orderStatus] ?? 0;

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-brand-border pb-6">
          <div>
            <Link href="/account/orders" className="text-xs text-brand-500 font-bold hover:underline flex items-center gap-1 mb-2">
              <ArrowLeft size={14} /> Back to My Orders
            </Link>
            <h1 className="font-display font-extrabold text-3xl text-white uppercase tracking-wider">
              ORDER TRACKING: #{order.orderNumber}
            </h1>
            <p className="text-xs text-gray-400">
              Placed on {new Date(order.createdAt).toLocaleDateString("en-PK", { dateStyle: "full" })}
            </p>
          </div>

          <div className="bg-brand-card border border-brand-border px-4 py-2 rounded-xl text-right">
            <span className="text-[10px] text-gray-400 uppercase font-bold block">CURRENT STATUS</span>
            <span className="text-sm font-extrabold text-brand-500 uppercase">{order.orderStatus}</span>
          </div>
        </div>

        {/* VISUAL TIMELINE TRACKER */}
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 sm:p-8 space-y-6 acid-glow">
          <h3 className="font-display font-bold text-white uppercase text-base tracking-wide border-b border-brand-border pb-4">
            DELIVERY STATUS TRACKER
          </h3>

          <div className="relative flex flex-col md:flex-row justify-between gap-6 md:gap-0">
            {timelineSteps.map((step, idx) => {
              const isCompleted = currentIndex >= idx;
              const isCurrent = currentIndex === idx;

              return (
                <div key={step.key} className="flex md:flex-col items-center gap-4 md:gap-2 text-left md:text-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs border-2 transition-all ${
                      isCompleted
                        ? "bg-brand-500 text-black border-brand-500 shadow-lg"
                        : "bg-brand-dark text-gray-500 border-brand-border"
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 size={20} /> : idx + 1}
                  </div>
                  <div>
                    <span className={`text-xs font-bold block ${isCompleted ? "text-white" : "text-gray-500"}`}>
                      {step.label}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] text-brand-500 font-semibold animate-pulse">In Progress</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Items Grid & Address Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Items */}
          <div className="md:col-span-2 space-y-4">
            <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
              <h3 className="font-display font-bold text-white uppercase text-sm border-b border-brand-border pb-3">
                PURCHASED ITEMS ({order.items.length})
              </h3>
              <div className="space-y-3">
                {order.items.map((item: any) => (
                  <div key={item.id} className="flex items-center gap-4 text-xs bg-brand-dark p-3 rounded-xl border border-brand-border">
                    <div className="relative w-16 h-16 bg-brand-card rounded-lg overflow-hidden shrink-0">
                      <Image src={extractDirectImageUrl(item.image)} alt={item.productName} fill className="object-cover" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-white">{item.productName}</p>
                      <p className="text-[10px] text-gray-400">
                        Size: {item.size} • Color: {item.color} • Qty: {item.quantity}
                      </p>
                      <p className="font-extrabold text-brand-500 mt-0.5">{formatPrice(item.price)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Shipping & Payment Info */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
            <h3 className="font-display font-bold text-white uppercase text-sm border-b border-brand-border pb-3">
              DELIVERY & PAYMENT
            </h3>

            <div className="text-xs space-y-3 text-gray-300">
              <div>
                <span className="text-[10px] font-bold text-gray-500 uppercase block">Shipping Address</span>
                <p className="font-bold text-white mt-0.5">{addressObj.fullName || order.customerName}</p>
                <p>{addressObj.street}</p>
                <p>{addressObj.city}, {addressObj.state} {addressObj.postalCode}</p>
                <p className="text-gray-400 mt-1">{order.customerPhone}</p>
              </div>

              <div className="pt-3 border-t border-brand-border">
                <span className="text-[10px] font-bold text-gray-500 uppercase block">Payment Info</span>
                <p className="font-bold text-white mt-0.5">Method: {order.paymentMethod}</p>
                <p>Status: <span className="text-brand-500 font-bold uppercase">{order.paymentStatus}</span></p>
              </div>

              <div className="pt-3 border-t border-brand-border space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-white">{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-bold text-white">{formatPrice(order.shipping)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-brand-500 font-bold">
                    <span>Discount</span>
                    <span>-{formatPrice(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-extrabold text-white border-t border-brand-border pt-2">
                  <span>Total</span>
                  <span className="text-brand-500">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
