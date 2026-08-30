"use client";

import React, { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      toast.success("Thank you for subscribing to SOLE ARCHIVE drops!");
      setEmail("");
    }
  };

  return (
    <footer className="bg-brand-card border-t border-brand-border text-brand-muted text-sm mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2" aria-label="SOLE ARCHIVE Homepage">
              <div className="bg-brand-500 text-black font-display font-bold text-xl px-2.5 py-1 rounded">
                SOLE
              </div>
              <span className="font-display font-extrabold text-xl tracking-widest text-brand-text">
                ARCHIVE<span className="text-brand-500">®</span>
              </span>
            </Link>
            <p className="text-brand-muted text-sm leading-relaxed max-w-sm">
              Pakistan&apos;s premier destination for authentic sneakers, hype streetwear, limited drops, and timeless athletic footwear. Guaranteed 100% original.
            </p>
            {/* Newsletter */}
            <form onSubmit={handleSubscribe} className="space-y-2 pt-2">
              <label htmlFor="footer-newsletter-email" className="text-xs font-bold uppercase tracking-wider text-brand-text block">
                STAY AHEAD OF THE DROP
              </label>
              <div className="flex items-center gap-2 max-w-md">
                <input
                  id="footer-newsletter-email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Newsletter email subscription"
                  className="bg-brand-dark border border-brand-border text-brand-text placeholder-brand-muted text-xs rounded-lg px-4 py-2.5 flex-1 focus:outline-none focus:border-brand-500"
                  required
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="bg-brand-500 hover:bg-brand-600 text-black font-bold text-xs uppercase px-5 py-2.5 rounded-lg transition-colors shadow-sm"
                >
                  SUBSCRIBE
                </button>
              </div>
            </form>
          </div>

          {/* Shop */}
          <div>
            <h3 className="font-display font-bold text-brand-text uppercase text-sm tracking-wider mb-4">
              SHOP COLLECTION
            </h3>
            <ul className="space-y-2 text-xs">
              <li><Link href="/men" className="text-brand-muted hover:text-brand-500 transition-colors">Men&apos;s Sneakers</Link></li>
              <li><Link href="/women" className="text-brand-muted hover:text-brand-500 transition-colors">Women&apos;s Sneakers</Link></li>
              <li><Link href="/kids" className="text-brand-muted hover:text-brand-500 transition-colors">Kids&apos; Footwear</Link></li>
              <li><Link href="/new-arrivals" className="text-brand-muted hover:text-brand-500 transition-colors">New Drops</Link></li>
              <li><Link href="/sale" className="text-brand-muted hover:text-brand-500 transition-colors">Sale & Clearances</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="font-display font-bold text-brand-text uppercase text-sm tracking-wider mb-4">
              CUSTOMER CARE
            </h3>
            <ul className="space-y-2 text-xs">
              <li><Link href="/faq" className="text-brand-muted hover:text-brand-500 transition-colors">FAQ & Sizing</Link></li>
              <li><Link href="/shipping" className="text-brand-muted hover:text-brand-500 transition-colors">Shipping & Delivery</Link></li>
              <li><Link href="/returns" className="text-brand-muted hover:text-brand-500 transition-colors">Returns & Refunds</Link></li>
              <li><Link href="/contact" className="text-brand-muted hover:text-brand-500 transition-colors">Contact Support</Link></li>
              <li><Link href="/privacy" className="text-brand-muted hover:text-brand-500 transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* About */}
          <div>
            <h3 className="font-display font-bold text-brand-text uppercase text-sm tracking-wider mb-4">
              SOLE ARCHIVE
            </h3>
            <ul className="space-y-2 text-xs">
              <li><Link href="/about" className="text-brand-muted hover:text-brand-500 transition-colors">Our Authenticity Guarantee</Link></li>
              <li><Link href="/terms" className="text-brand-muted hover:text-brand-500 transition-colors">Terms of Service</Link></li>
              <li><Link href="/account" className="text-brand-muted hover:text-brand-500 transition-colors">Account Dashboard</Link></li>
              <li><Link href="/admin/login" className="text-brand-muted hover:text-brand-500 transition-colors">Admin Portal</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-brand-border/60 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-brand-muted">
          <p>© {new Date().getFullYear()} SOLE ARCHIVE Pakistan. All rights reserved. 100% Genuine Guaranteed.</p>
          <div className="flex items-center gap-4">
            <span>Cash on Delivery (COD)</span>
            <span>•</span>
            <span>Bank Transfer</span>
            <span>•</span>
            <span>TCS Express Tracking</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
