"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { formatPrice, extractDirectImageUrl } from "@/lib/utils";
import { ShieldCheck, Truck, CreditCard, CheckCircle2, ArrowRight, Lock, LogIn, UserPlus } from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, subtotal, shippingFee, discountAmount, totalPrice, appliedCoupon, clearCart } = useCart();
  const { user, isLoading } = useAuth();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [street, setStreet] = useState("");
  const [city, setCity] = useState("Lahore");
  const [state, setState] = useState("Punjab");
  const [postalCode, setPostalCode] = useState("54000");

  const [paymentMethod, setPaymentMethod] = useState<"COD" | "CARD">("COD");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setCustomerName(user.name || "");
      setCustomerEmail(user.email || "");
      setCustomerPhone(user.phone || "");
    }
  }, [user]);

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center text-white space-y-4">
        <Navbar />
        <h2 className="text-xl font-bold uppercase">YOUR CART IS EMPTY</h2>
        <button onClick={() => router.push("/shop")} className="bg-brand-500 text-black px-6 py-3 font-bold rounded-xl text-xs">
          BACK TO STORE
        </button>
      </div>
    );
  }

  // Requirement 2: Login required before completing checkout
  if (!isLoading && !user) {
    return (
      <div className="min-h-screen flex flex-col bg-brand-dark">
        <Navbar />

        <main className="flex-1 max-w-3xl mx-auto px-4 py-16 w-full space-y-8">
          <div className="bg-brand-card border border-brand-border rounded-3xl p-8 sm:p-10 space-y-6 acid-glow text-center">
            <div className="w-16 h-16 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-500 flex items-center justify-center mx-auto">
              <Lock size={32} />
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-brand-500">
                CHECKOUT AUTHENTICATION REQUIRED
              </span>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white uppercase tracking-wide">
                PLEASE SIGN IN TO COMPLETE YOUR ORDER
              </h1>
              <p className="text-xs sm:text-sm text-gray-300 max-w-lg mx-auto leading-relaxed">
                You can freely browse sneakers and build your cart, but an account is required before placing your order so you can track deliveries and manage orders.
              </p>
            </div>

            <div className="bg-brand-dark border border-brand-border rounded-2xl p-4 text-xs flex items-center justify-between">
              <span className="text-gray-400">Cart Total ({cart.length} items):</span>
              <span className="text-base font-extrabold text-brand-500">{formatPrice(totalPrice)}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <Link
                href="/login?redirect=/checkout"
                className="bg-brand-500 hover:bg-brand-600 text-black font-extrabold text-xs uppercase py-3.5 px-6 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
              >
                <LogIn size={16} /> Sign In to Continue
              </Link>
              <Link
                href="/signup?redirect=/checkout"
                className="bg-brand-dark hover:bg-brand-border/40 text-white border border-brand-border font-bold text-xs uppercase py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <UserPlus size={16} /> Create Customer Account
              </Link>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in before placing your order.");
      router.push("/login?redirect=/checkout");
      return;
    }
    if (!customerName || !customerEmail || !customerPhone || !street || !city) {
      toast.error("Please fill in all shipping details");
      return;
    }

    setIsSubmitting(true);
    try {
      const orderPayload = {
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress: {
          fullName: customerName,
          phone: customerPhone,
          street,
          city,
          state,
          postalCode,
          country: "Pakistan",
        },
        items: cart.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        })),
        paymentMethod,
        couponCode: appliedCoupon?.code || null,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Order placement failed");
        return;
      }

      toast.success(`Order #${data.order.orderNumber} placed successfully!`);
      clearCart();
      router.push(`/account/orders/${data.order.id}`);
    } catch (err: any) {
      toast.error("Failed to place order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-8">
        <div className="border-b border-brand-border pb-4">
          <h1 className="font-display font-extrabold text-3xl text-brand-text uppercase tracking-wider">
            SECURE CHECKOUT
          </h1>
        </div>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Inputs */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Customer Info */}
            <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
              <h3 className="font-display font-bold text-brand-text text-base uppercase tracking-wide flex items-center gap-2 border-b border-brand-border pb-3">
                <span className="bg-brand-500 text-black w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs">
                  1
                </span>
                CUSTOMER INFORMATION
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-brand-text font-bold uppercase mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Hassan Raza"
                    className="w-full bg-brand-dark border border-brand-border text-brand-text placeholder-brand-muted rounded-xl p-3 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-brand-text font-bold uppercase mb-1">Phone Number (COD Verification)</label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full bg-brand-dark border border-brand-border text-brand-text placeholder-brand-muted rounded-xl p-3 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-brand-text font-bold uppercase mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="hassan@example.com"
                    className="w-full bg-brand-dark border border-brand-border text-brand-text placeholder-brand-muted rounded-xl p-3 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Shipping Address */}
            <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
              <h3 className="font-display font-bold text-brand-text text-base uppercase tracking-wide flex items-center gap-2 border-b border-brand-border pb-3">
                <span className="bg-brand-500 text-black w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs">
                  2
                </span>
                SHIPPING ADDRESS
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="sm:col-span-2">
                  <label className="block text-brand-text font-bold uppercase mb-1">Street Address / House #</label>
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="House #45, Street 12, Sector C, Gulberg"
                    className="w-full bg-brand-dark border border-brand-border text-brand-text placeholder-brand-muted rounded-xl p-3 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-brand-text font-bold uppercase mb-1">City</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3 focus:outline-none focus:border-brand-500"
                  >
                    <option value="Lahore">Lahore</option>
                    <option value="Karachi">Karachi</option>
                    <option value="Islamabad">Islamabad</option>
                    <option value="Rawalpindi">Rawalpindi</option>
                    <option value="Faisalabad">Faisalabad</option>
                    <option value="Multan">Multan</option>
                    <option value="Peshawar">Peshawar</option>
                    <option value="Quetta">Quetta</option>
                  </select>
                </div>
                <div>
                  <label className="block text-brand-text font-bold uppercase mb-1">Postal Code</label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="e.g. 54000"
                    className="w-full bg-brand-dark border border-brand-border text-brand-text placeholder-brand-muted rounded-xl p-3 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Payment Method */}
            <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
              <h3 className="font-display font-bold text-brand-text text-base uppercase tracking-wide flex items-center gap-2 border-b border-brand-border pb-3">
                <span className="bg-brand-500 text-black w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs">
                  3
                </span>
                PAYMENT METHOD
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label
                  onClick={() => setPaymentMethod("COD")}
                  className={`p-4 rounded-xl border cursor-pointer flex items-center gap-3 transition-all ${
                    paymentMethod === "COD"
                      ? "bg-brand-500/10 border-brand-500 text-brand-text"
                      : "bg-brand-dark border-brand-border text-brand-muted"
                  }`}
                >
                  <Truck size={24} className={paymentMethod === "COD" ? "text-brand-500" : ""} />
                  <div>
                    <p className="text-xs font-bold uppercase text-brand-text">Cash on Delivery (COD)</p>
                    <p className="text-[10px] text-brand-muted">Pay when your order arrives</p>
                  </div>
                </label>

                <label
                  onClick={() => setPaymentMethod("CARD")}
                  className={`p-4 rounded-xl border cursor-pointer flex items-center gap-3 transition-all ${
                    paymentMethod === "CARD"
                      ? "bg-brand-500/10 border-brand-500 text-brand-text"
                      : "bg-brand-dark border-brand-border text-brand-muted"
                  }`}
                >
                  <CreditCard size={24} className={paymentMethod === "CARD" ? "text-brand-500" : ""} />
                  <div>
                    <p className="text-xs font-bold uppercase text-brand-text">Debit / Credit Card</p>
                    <p className="text-[10px] text-brand-muted">Visa, Mastercard accepted</p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right Summary */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-6 sticky top-28 acid-glow">
            <h3 className="font-display font-extrabold text-xl text-brand-text uppercase tracking-wider border-b border-brand-border pb-4">
              ORDER ITEMS ({cart.length})
            </h3>

            {/* Cart Items List */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-xs">
                  <div className="relative w-12 h-12 bg-brand-dark rounded-lg overflow-hidden shrink-0 border border-brand-border">
                    <Image src={extractDirectImageUrl(item.image)} alt={item.productName} fill className="object-cover" />
                  </div>
                  <div className="flex-1 truncate">
                    <p className="font-bold text-brand-text truncate">{item.productName}</p>
                    <p className="text-[10px] text-brand-muted">
                      Size: {item.size} • Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-brand-text">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            {/* Breakdown */}
            <div className="space-y-2 text-xs text-brand-text border-t border-brand-border pt-4">
              <div className="flex justify-between">
                <span className="text-brand-muted">Subtotal</span>
                <span className="font-bold text-brand-text">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-muted">Shipping</span>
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
                <span>TOTAL DUE</span>
                <span className="text-brand-500">{formatPrice(totalPrice)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-black font-extrabold text-xs uppercase py-4 rounded-xl transition-all shadow-xl acid-glow flex items-center justify-center gap-2"
            >
              <CheckCircle2 size={18} /> {isSubmitting ? "PROCESSING ORDER..." : "PLACE ORDER NOW"}
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
