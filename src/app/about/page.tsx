"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ShieldCheck, Award, Sparkles, HeartHandshake } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-16 w-full space-y-12">
        <div className="text-center space-y-3">
          <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">ABOUT US</span>
          <h1 className="font-display font-extrabold text-4xl text-white uppercase tracking-wider">
            SOLE ARCHIVE® SNEAKER CULTURE
          </h1>
          <p className="text-sm text-gray-400 max-w-xl mx-auto leading-relaxed">
            Pakistan&apos;s leading online destination for authentic sneakers, hype streetwear, and performance footwear.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-300">
          <div className="bg-brand-card border border-brand-border p-6 rounded-2xl space-y-2">
            <ShieldCheck className="text-brand-500" size={28} />
            <h3 className="font-bold text-white text-base">100% Authenticity Guaranteed</h3>
            <p className="text-gray-400 leading-relaxed">
              Every single pair in our inventory is thoroughly inspected by expert authenticators before being made available for purchase.
            </p>
          </div>

          <div className="bg-brand-card border border-brand-border p-6 rounded-2xl space-y-2">
            <Sparkles className="text-brand-500" size={28} />
            <h3 className="font-bold text-white text-base">Exclusive Drop Access</h3>
            <p className="text-gray-400 leading-relaxed">
              We bring the world&apos;s most sought-after releases from Nike, Jordan, Yeezy, Adidas, and New Balance straight to your doorstep.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
