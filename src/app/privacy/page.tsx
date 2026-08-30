import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-16 w-full space-y-8">
        <div className="border-b border-brand-border pb-6">
          <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">
            DATA PROTECTION
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white uppercase tracking-wider mt-1">
            PRIVACY POLICY
          </h1>
          <p className="text-xs text-gray-400 mt-2">
            Last updated: August 2026. How SOLE ARCHIVE safeguards your customer data.
          </p>
        </div>

        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-6 text-xs text-gray-300 leading-relaxed">
          <section className="space-y-2">
            <h3 className="font-bold text-white text-sm uppercase">1. Information We Collect</h3>
            <p>
              When you create an account or place an order, we collect essential shipping and contact details (name, email address, contact phone number, and physical delivery address) necessary to dispatch and deliver your footwear orders.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-bold text-white text-sm uppercase">2. Security &amp; Password Protection</h3>
            <p>
              All customer passwords are cryptographically hashed using industry-standard bcrypt hashing. We never store plain text passwords, and payment information is tokenized and processed securely.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-bold text-white text-sm uppercase">3. Third-Party Sharing</h3>
            <p>
              We do not sell, rent, or trade customer information. Data is solely shared with trusted courier logistics partners strictly to fulfill physical delivery of your purchases.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
