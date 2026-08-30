import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Truck, Clock, ShieldCheck, MapPin } from "lucide-react";

export default function ShippingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-16 w-full space-y-10">
        <div className="border-b border-brand-border pb-6">
          <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">
            LOGISTICS &amp; FULFILLMENT
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white uppercase tracking-wider mt-1">
            SHIPPING POLICY
          </h1>
          <p className="text-xs text-gray-400 mt-2">
            Everything you need to know about nationwide sneaker delivery across Pakistan.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/30 text-brand-500 flex items-center justify-center">
              <Truck size={20} />
            </div>
            <h3 className="font-bold text-white text-base">Nationwide Delivery</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              We deliver to all major cities across Pakistan including Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, and Peshawar within 2 to 4 business days.
            </p>
          </div>

          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/30 text-brand-500 flex items-center justify-center">
              <ShieldCheck size={20} />
            </div>
            <h3 className="font-bold text-white text-base">Free Shipping Threshold</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Enjoy free standard courier shipping on all orders over PKR 25,000. Orders below PKR 25,000 are subject to a flat delivery fee of PKR 250.
            </p>
          </div>

          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/30 text-brand-500 flex items-center justify-center">
              <Clock size={20} />
            </div>
            <h3 className="font-bold text-white text-base">Same-Day Dispatch</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              All confirmed orders placed before 3:00 PM (PKT) Monday through Saturday are dispatched on the same day through our verified logistics partners.
            </p>
          </div>

          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/30 text-brand-500 flex items-center justify-center">
              <MapPin size={20} />
            </div>
            <h3 className="font-bold text-white text-base">Live Order Tracking</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Upon dispatch, a courier tracking number is assigned to your order. You can monitor status directly inside your customer account.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
