"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function FAQPage() {
  const faqs = [
    { q: "Are all shoes 100% authentic?", a: "Yes, every shoe on SOLE ARCHIVE is 100% genuine and sourced directly from verified authorized retail channels." },
    { q: "How long does shipping take?", a: "Orders are dispatched within 24 hours. Delivery takes 2 to 4 business days depending on your city across Pakistan." },
    { q: "Do you offer Cash on Delivery (COD)?", a: "Yes! COD is available for all nationwide orders." },
    { q: "Can I exchange for a different size?", a: "Yes, we provide 7 days hassle-free size exchange provided the shoe is unworn and tags remain intact." },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-16 w-full space-y-8">
        <div className="text-center space-y-2">
          <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">HELP CENTER</span>
          <h1 className="font-display font-extrabold text-4xl text-white uppercase tracking-wider">
            FREQUENTLY ASKED QUESTIONS
          </h1>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-brand-card border border-brand-border p-6 rounded-2xl space-y-2">
              <h3 className="font-bold text-white text-sm uppercase">{faq.q}</h3>
              <p className="text-xs text-gray-400 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
