"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { formatPrice, extractDirectImageUrl } from "@/lib/utils";
import { Trash2, ShoppingBag, ArrowRight, Minus, Plus, Ticket, Check } from "lucide-react";

export default function CartPage() {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    subtotal,
    shippingFee,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    discountAmount,
    totalPrice,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [isApplying, setIsApplying] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setIsApplying(true);
    await applyCoupon(couponInput.trim());
    setIsApplying(false);
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-brand-dark">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
          <div className="w-20 h-20 bg-brand-card border border-brand-border rounded-full flex items-center justify-center text-gray-500 mb-4">
            <ShoppingBag size={36} />
          </div>
          <h2 className="font-display font-extrabold text-3xl text-white uppercase tracking-wider">
            YOUR CART IS EMPTY
          </h2>
          <p className="text-xs text-gray-400 mt-2 max-w-sm">
            Looks like you haven&apos;t added any sneakers to your cart yet. Explore our fresh drops!
          </p>
          <Link
            href="/shop"
            className="mt-6 bg-brand-500 hover:bg-brand-600 text-black font-extrabold text-xs uppercase px-8 py-4 rounded-xl transition-all shadow-xl acid-glow inline-flex items-center gap-2"
          >
            CONTINUE SHOPPING <ArrowRight size={16} />
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-8">
        <div className="border-b border-brand-border pb-4">
          <h1 className="font-display font-extrabold text-3xl text-brand-text uppercase tracking-wider">
            SHOPPING CART ({cart.length} ITEMS)
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Table / List */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div
                key={item.id}
                className="bg-brand-card border border-brand-border rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 relative"
              >
                {/* Thumbnail */}
                <Link href={`/product/${item.slug}`} className="relative w-24 h-24 bg-brand-dark rounded-xl overflow-hidden shrink-0">
                  <Image src={extractDirectImageUrl(item.image)} alt={item.productName} fill className="object-cover" />
                </Link>

                {/* Details */}
                <div className="flex-1 space-y-1 text-center sm:text-left">
                  {item.brandName && (
                    <span className="text-[10px] font-extrabold text-brand-500 uppercase tracking-widest">
                      {item.brandName}
                    </span>
                  )}
                  <Link href={`/product/${item.slug}`}>
                    <h3 className="text-sm font-bold text-brand-text hover:text-brand-500 transition-colors">
                      {item.productName}
                    </h3>
                  </Link>
                  <p className="text-xs text-brand-muted">
                    Size: <span className="text-brand-text font-bold">{item.size}</span> | Color:{" "}
                    <span className="text-brand-text font-bold">{item.color}</span>
                  </p>
                  <p className="text-sm font-extrabold text-brand-text pt-1">
                    {formatPrice(item.price)}
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-3 border border-brand-border rounded-xl bg-brand-dark p-1">
                  <button
                    onClick={() => updateQuantity(item.id, -1)}
                    className="p-2 text-brand-muted hover:text-brand-text transition-colors"
                    aria-label={`Decrease quantity of ${item.productName}`}
                  >
                    <Minus size={14} />
                  </button>
                  <span className="font-bold text-xs text-brand-text px-2">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, 1)}
                    className="p-2 text-brand-muted hover:text-brand-text transition-colors"
                    aria-label={`Increase quantity of ${item.productName}`}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {/* Item Total & Remove */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2">
                  <span className="font-extrabold text-brand-text text-base">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-brand-muted hover:text-rose-500 p-2 transition-colors"
                    title="Remove item"
                    aria-label={`Remove ${item.productName} from cart`}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Right Summary Panel */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-6 sticky top-28 acid-glow">
            <h3 className="font-display font-extrabold text-xl text-brand-text uppercase tracking-wider border-b border-brand-border pb-4">
              ORDER SUMMARY
            </h3>

            {/* Coupon Box */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-text uppercase tracking-wider flex items-center gap-1.5">
                <Ticket size={14} className="text-brand-500" /> Coupon Code
              </label>

              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-brand-500/10 border border-brand-500/30 p-3 rounded-xl">
                  <div>
                    <span className="text-xs font-bold text-brand-500 uppercase">{appliedCoupon.code}</span>
                    <p className="text-[10px] text-brand-muted">Coupon applied successfully</p>
                  </div>
                  <button onClick={removeCoupon} className="text-xs text-rose-500 font-bold hover:underline">
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. SOLE10"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="bg-brand-dark border border-brand-border text-brand-text placeholder-brand-muted text-xs rounded-xl px-3 py-2.5 flex-1 focus:outline-none focus:border-brand-500 uppercase"
                  />
                  <button
                    type="submit"
                    disabled={isApplying}
                    className="bg-brand-500 text-black font-bold uppercase text-xs px-4 py-2.5 rounded-xl hover:bg-brand-600 transition-colors shadow-sm"
                  >
                    APPLY
                  </button>
                </form>
              )}
            </div>

            {/* Price Calculations */}
            <div className="space-y-3 text-xs text-brand-text border-t border-brand-border pt-4">
              <div className="flex justify-between">
                <span className="text-brand-muted">Subtotal</span>
                <span className="font-bold text-brand-text">{formatPrice(subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-brand-muted">Shipping (Pakistan Courier)</span>
                <span className="font-bold text-brand-text">
                  {shippingFee === 0 ? <span className="text-brand-500">FREE</span> : formatPrice(shippingFee)}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-brand-500 font-bold">
                  <span>Discount</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-base font-extrabold text-brand-text border-t border-brand-border pt-3">
                <span>TOTAL</span>
                <span className="text-brand-500">{formatPrice(totalPrice)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="w-full bg-brand-500 hover:bg-brand-600 text-black font-extrabold text-xs uppercase py-4 rounded-xl transition-all shadow-xl acid-glow flex items-center justify-center gap-2"
            >
              PROCEED TO CHECKOUT <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
