import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-16 w-full space-y-8">
        <div className="border-b border-brand-border pb-6">
          <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">
            LEGAL AGREEMENT
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white uppercase tracking-wider mt-1">
            TERMS OF SERVICE
          </h1>
          <p className="text-xs text-gray-400 mt-2">
            Terms and conditions governing orders placed on SOLE ARCHIVE.
          </p>
        </div>

        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-6 text-xs text-gray-300 leading-relaxed">
          <section className="space-y-2">
            <h3 className="font-bold text-white text-sm uppercase">1. Authenticity Guarantee</h3>
            <p>
              SOLE ARCHIVE guarantees that all products listed on this platform are 100% genuine and verified authentic. Any demonstrated non-authentic pair is eligible for a full 100% refund.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-bold text-white text-sm uppercase">2. Order Acceptance &amp; Pricing</h3>
            <p>
              All prices are displayed in Pakistani Rupees (PKR) and include applicable local taxes. We reserve the right to decline or cancel any order containing typographical pricing errors.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-bold text-white text-sm uppercase">3. Payment &amp; Cash on Delivery</h3>
            <p>
              For Cash on Delivery (COD) orders, payment must be handed to the verified delivery courier before inspecting package contents, adhering to standard Pakistan courier regulations.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
