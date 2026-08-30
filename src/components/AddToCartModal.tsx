"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatPrice, extractDirectImageUrl } from "@/lib/utils";
import { CheckCircle2, ShoppingBag, X } from "lucide-react";

export default function AddToCartModal() {
  const { lastAddedItem, isAddedModalOpen, closeAddedModal, cartCount } = useCart();

  if (!isAddedModalOpen || !lastAddedItem) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div
        className="bg-brand-card border border-brand-border rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-6 acid-glow relative animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={closeAddedModal}
          aria-label="Close dialog"
          className="absolute top-4 right-4 text-brand-muted hover:text-brand-text p-1.5 rounded-full hover:bg-brand-dark transition-colors"
          title="Close"
        >
          <X size={20} />
        </button>

        {/* Top notification bar */}
        <div className="flex items-center gap-2.5 text-brand-500 pb-4 border-b border-brand-border">
          <CheckCircle2 size={22} className="shrink-0" />
          <div>
            <h3 className="font-display font-extrabold text-sm sm:text-base uppercase tracking-wider text-brand-text">
              ADDED TO CART SUCCESSFULLY
            </h3>
            <p className="text-[11px] text-brand-muted">Cart now contains {cartCount} item(s)</p>
          </div>
        </div>

        {/* Product Details Grid */}
        <div className="flex items-center gap-4 bg-brand-dark p-4 rounded-2xl border border-brand-border">
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 border border-brand-border/60 bg-black">
            <Image
              src={extractDirectImageUrl(lastAddedItem.image)}
              alt={lastAddedItem.productName}
              fill
              className="object-cover"
            />
          </div>

          <div className="flex-1 space-y-1.5 min-w-0">
            {lastAddedItem.brandName && (
              <span className="text-[10px] font-extrabold text-brand-500 uppercase tracking-widest block">
                {lastAddedItem.brandName}
              </span>
            )}
            <h4 className="font-bold text-brand-text text-sm truncate">{lastAddedItem.productName}</h4>

            <div className="flex flex-wrap items-center gap-3 text-xs text-brand-text">
              <span className="bg-brand-card px-2 py-0.5 rounded border border-brand-border">
                Size: <strong className="text-brand-text">{lastAddedItem.size}</strong>
              </span>
              <span className="bg-brand-card px-2 py-0.5 rounded border border-brand-border">
                Color: <strong className="text-brand-text">{lastAddedItem.color}</strong>
              </span>
              <span className="text-brand-muted">
                Qty: <strong className="text-brand-text">{lastAddedItem.quantity}</strong>
              </span>
            </div>

            <p className="font-extrabold text-brand-500 text-sm pt-1">
              {formatPrice(lastAddedItem.price * lastAddedItem.quantity)}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <button
            onClick={closeAddedModal}
            className="w-full sm:flex-1 bg-brand-card hover:bg-brand-border text-brand-text border border-brand-border font-bold text-xs uppercase py-3.5 px-4 rounded-xl transition-all text-center"
          >
            Continue Shopping
          </button>
          <Link
            href="/cart"
            onClick={closeAddedModal}
            className="w-full sm:flex-1 bg-brand-500 hover:bg-brand-600 text-black font-extrabold text-xs uppercase py-3.5 px-4 rounded-xl transition-all shadow-xl acid-glow flex items-center justify-center gap-2"
          >
            <ShoppingBag size={16} /> View Cart &amp; Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
