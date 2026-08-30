import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { RotateCcw, CheckCircle2, ShieldAlert, PackageCheck } from "lucide-react";

export default function ReturnsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-16 w-full space-y-10">
        <div className="border-b border-brand-border pb-6">
          <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">
            HASSLE-FREE PROMISE
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white uppercase tracking-wider mt-1">
            RETURNS &amp; SIZE EXCHANGES
          </h1>
          <p className="text-xs text-gray-400 mt-2">
            7-day return policy for peace of mind when ordering sneakers online.
          </p>
        </div>

        <div className="space-y-6">
          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-3 text-brand-500 font-bold text-base">
              <RotateCcw size={20} />
              <h3 className="text-white">7-Day Return Window</h3>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              If your sneakers don&apos;t fit or you wish to exchange them, you have 7 calendar days from the date of delivery to request a size swap or refund.
            </p>
          </div>

          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-3 text-brand-500 font-bold text-base">
              <CheckCircle2 size={20} />
              <h3 className="text-white">Eligibility Conditions</h3>
            </div>
            <ul className="text-xs text-gray-400 space-y-2 list-disc pl-5">
              <li>Sneakers must be brand new, unwashed, and unworn outdoors.</li>
              <li>Original shoe box, tissue wrap, and authentic manufacturer tags must be intact.</li>
              <li>Proof of purchase (Order Number or invoice) must be provided.</li>
            </ul>
          </div>

          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-3 text-brand-500 font-bold text-base">
              <PackageCheck size={20} />
              <h3 className="text-white">How to Initiate a Return</h3>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Log into your account, visit <strong className="text-white">My Orders</strong>, and click &quot;Request Return / Exchange&quot; on your order, or reach out to our team using the live Chat Support widget.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
