"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import ProductCard from "@/components/ProductCard";
import { ArrowRight, Sparkles, ShieldCheck, Truck, RefreshCw, Star, Flame, Clock, Zap } from "lucide-react";

interface HomeClientProps {
  initialNewArrivals: any[];
  initialSaleItems: any[];
  initialFeaturedItems: any[];
}

export default function HomeClient({
  initialNewArrivals,
  initialSaleItems,
  initialFeaturedItems,
}: HomeClientProps) {
  const [saleItems, setSaleItems] = useState<any[]>(initialSaleItems || []);
  const [newArrivals] = useState<any[]>(initialNewArrivals || []);
  const [featuredItems] = useState<any[]>(initialFeaturedItems || []);

  // Filter products that are currently active
  const activeSaleItems = useMemo(() => {
    const now = Date.now();
    return saleItems.filter((p) => {
      if (!p.isSale) return false;
      if (p.saleStart && new Date(p.saleStart).getTime() > now) return false;
      if (p.saleEnd && new Date(p.saleEnd).getTime() <= now) return false;
      return true;
    });
  }, [saleItems]);

  // Campaign end time is the earliest saleEnd timestamp among active items
  const campaignEndTime = useMemo(() => {
    const endTimes = activeSaleItems
      .filter((p) => p.saleEnd)
      .map((p) => new Date(p.saleEnd).getTime())
      .sort((a, b) => a - b);
    return endTimes.length > 0 ? endTimes[0] : null;
  }, [activeSaleItems]);

  const initialTime = useMemo(() => {
    if (!campaignEndTime) return null;
    const diff = campaignEndTime - Date.now();
    if (diff <= 0) return null;
    return {
      hours: Math.floor(diff / (1000 * 60 * 60)),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    };
  }, [campaignEndTime]);

  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number } | null>(initialTime);

  // Single live countdown timer using real stored expiration timestamps
  useEffect(() => {
    if (!campaignEndTime) {
      setTimeLeft(null);
      return;
    }

    const updateCountdown = () => {
      const now = Date.now();
      const diff = campaignEndTime - now;

      if (diff <= 0) {
        setTimeLeft(null);
        // Remove expired products dynamically from active flash sale
        setSaleItems((prev) =>
          prev.filter((p) => !p.saleEnd || new Date(p.saleEnd).getTime() > now)
        );
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ hours, minutes, seconds });
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [campaignEndTime]);

  const pad = (n: number) => n.toString().padStart(2, "0");

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-card to-brand-dark py-20 lg:py-32 border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Text */}
            <div className="space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/30 text-brand-500 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
                <Sparkles size={14} /> NEW SEASON DROPS 2026
              </div>

              <h1 className="font-display font-extrabold text-4xl sm:text-6xl lg:text-7xl text-brand-text tracking-tight uppercase leading-[0.95]">
                STEP INTO YOUR <span className="text-brand-500 underline decoration-4">STYLE</span>
              </h1>

              <p className="text-brand-muted text-base sm:text-lg max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
                Discover authentic limited-edition sneakers, performance runners, and iconic lifestyle silhouettes from top global brands.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-4">
                <Link
                  href="/men"
                  aria-label="Shop Men's footwear collection"
                  className="bg-brand-500 hover:bg-brand-600 text-black font-extrabold text-sm uppercase px-8 py-4 rounded-xl transition-all shadow-xl acid-glow flex items-center gap-2"
                >
                  SHOP MEN <ArrowRight size={18} />
                </Link>
                <Link
                  href="/women"
                  aria-label="Shop Women's footwear collection"
                  className="bg-brand-card hover:bg-brand-cardHover text-brand-text font-extrabold text-sm uppercase px-8 py-4 rounded-xl border border-brand-border transition-all flex items-center gap-2"
                >
                  SHOP WOMEN
                </Link>
              </div>

              {/* Features Badges */}
              <div className="grid grid-cols-3 gap-4 pt-8 border-t border-brand-border/60 text-xs text-brand-muted">
                <div className="flex items-center gap-2 justify-center lg:justify-start">
                  <ShieldCheck className="text-brand-500" size={18} />
                  <span>100% Authentic</span>
                </div>
                <div className="flex items-center gap-2 justify-center lg:justify-start">
                  <Truck className="text-brand-500" size={18} />
                  <span>Fast COD Shipping</span>
                </div>
                <div className="flex items-center gap-2 justify-center lg:justify-start">
                  <RefreshCw className="text-brand-500" size={18} />
                  <span>7 Days Return</span>
                </div>
              </div>
            </div>

            {/* Right Visual Image - Eager Priority LCP */}
            <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden border border-brand-border shadow-2xl group">
              <Image
                src="https://images.unsplash.com/photo-1552346154-21d32810aba3?q=80&w=1000&fit=crop"
                alt="Air Jordan 1 Dark Mocha"
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-8">
                <div>
                  <span className="bg-brand-500 text-black font-extrabold text-[10px] uppercase px-2.5 py-1 rounded-md">
                    FEATURED DROP
                  </span>
                  <h2 className="text-2xl font-bold text-white mt-1">Air Jordan 1 Dark Mocha</h2>
                  <p className="text-xs text-gray-300">100% Authentic Guaranteed</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 24-HOUR FLASH OFFER SECTION */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-6 border-b border-brand-border">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="bg-rose-600 text-white text-xs font-black uppercase px-2.5 py-1 rounded-md tracking-wider flex items-center gap-1.5 shadow-sm">
                <Flame size={14} className="fill-white" /> 24-HOUR FLASH OFFERS
              </span>

              {/* Single Prominent Countdown showing remaining campaign time */}
              {timeLeft && (
                <div
                  suppressHydrationWarning
                  aria-label={`Flash sale ends in ${timeLeft.hours} hours, ${timeLeft.minutes} minutes, ${timeLeft.seconds} seconds`}
                  className="flex items-center gap-1.5 bg-rose-600/10 border border-rose-500/30 text-rose-500 px-3 py-1 rounded-xl font-mono text-xs font-bold"
                >
                  <Clock size={14} className="animate-pulse" />
                  <span className="uppercase text-[11px] font-black tracking-wider">ENDS IN:</span>
                  <span className="bg-rose-600 text-white px-1.5 py-0.5 rounded text-xs font-black tracking-wider">
                    {pad(timeLeft.hours)}h
                  </span>
                  <span>:</span>
                  <span className="bg-rose-600 text-white px-1.5 py-0.5 rounded text-xs font-black tracking-wider">
                    {pad(timeLeft.minutes)}m
                  </span>
                  <span>:</span>
                  <span className="bg-rose-600 text-white px-1.5 py-0.5 rounded text-xs font-black tracking-wider">
                    {pad(timeLeft.seconds)}s
                  </span>
                </div>
              )}
            </div>

            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-brand-text uppercase tracking-wider">
              TODAY&apos;S FLASH DEALS
            </h2>
            <p className="text-xs sm:text-sm text-brand-muted max-w-2xl">
              Strictly limited 24-hour deals on authenticated sneakers and shoes. Once the campaign timer hits zero, products instantly revert to their regular catalog prices.
            </p>
          </div>

          <Link
            href="/sale"
            aria-label="View all clearance and sale footwear"
            className="text-xs font-bold text-brand-muted hover:text-brand-500 uppercase flex items-center gap-1.5 transition-colors self-start md:self-end pb-1 whitespace-nowrap"
          >
            VIEW ALL CLEARANCE <ArrowRight size={16} />
          </Link>
        </div>

        {/* Display Actual Sale Products Directly */}
        {activeSaleItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {activeSaleItems.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          /* Clean Empty State only when genuine zero active sales exist */
          <div className="bg-brand-card border border-brand-border rounded-3xl p-12 text-center space-y-4 max-w-md mx-auto shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center mx-auto">
              <Zap size={32} />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-display font-bold text-xl text-brand-text uppercase">
                ALL FLASH SALES COMPLETED FOR TODAY
              </h3>
              <p className="text-xs text-brand-muted leading-relaxed">
                Today&apos;s 24-hour offers have ended and returned to regular catalog prices. Check back tomorrow for the next drops!
              </p>
            </div>
            <Link
              href="/shop"
              aria-label="Browse full shoe catalog"
              className="inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-black font-bold uppercase text-xs px-6 py-3.5 rounded-xl transition-all shadow-md"
            >
              BROWSE FULL CATALOG <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </section>

      {/* CATEGORY EXPLORATION (3 CARDS) */}
      <section className="py-16 bg-brand-card/40 border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-brand-text uppercase tracking-wider">
              EXPLORE COLLECTIONS
            </h2>
            <p className="text-brand-muted text-sm">Curated lineups tailored for every footwear enthusiast</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* MEN */}
            <Link
              href="/men"
              aria-label="Browse Men's Footwear"
              className="group relative h-96 rounded-3xl overflow-hidden border border-brand-border block shadow-xl acid-glow"
            >
              <Image
                src="https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=600&fit=crop"
                alt="Men Collection"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-end p-8">
                <h3 className="font-display font-bold text-3xl text-white uppercase tracking-wide">
                  MEN&apos;S SHOES
                </h3>
                <p className="text-xs text-gray-300 mb-4">Athletic, street and casual sneakers</p>
                <span className="inline-flex items-center gap-2 text-brand-500 font-bold text-xs uppercase group-hover:translate-x-2 transition-transform">
                  SHOP MEN <ArrowRight size={16} />
                </span>
              </div>
            </Link>

            {/* WOMEN */}
            <Link
              href="/women"
              aria-label="Browse Women's Footwear"
              className="group relative h-96 rounded-3xl overflow-hidden border border-brand-border block shadow-xl acid-glow"
            >
              <Image
                src="https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=600&fit=crop"
                alt="Women Collection"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-end p-8">
                <h3 className="font-display font-bold text-3xl text-white uppercase tracking-wide">
                  WOMEN&apos;S SHOES
                </h3>
                <p className="text-xs text-gray-300 mb-4">Trending styles, runners, and daily essentials</p>
                <span className="inline-flex items-center gap-2 text-brand-500 font-bold text-xs uppercase group-hover:translate-x-2 transition-transform">
                  SHOP WOMEN <ArrowRight size={16} />
                </span>
              </div>
            </Link>

            {/* KIDS */}
            <Link
              href="/kids"
              aria-label="Browse Kids' Footwear"
              className="group relative h-96 rounded-3xl overflow-hidden border border-brand-border block shadow-xl acid-glow"
            >
              <Image
                src="https://images.unsplash.com/photo-1514989940723-e8e51635b782?q=80&w=600&fit=crop"
                alt="Kids Collection"
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-end p-8">
                <h3 className="font-display font-bold text-3xl text-white uppercase tracking-wide">
                  KIDS&apos; SHOES
                </h3>
                <p className="text-xs text-gray-300 mb-4">Durable & stylish footwear for juniors</p>
                <span className="inline-flex items-center gap-2 text-brand-500 font-bold text-xs uppercase group-hover:translate-x-2 transition-transform">
                  SHOP KIDS <ArrowRight size={16} />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* DYNAMIC NEW ARRIVALS */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-10 pb-4 border-b border-brand-border">
          <div>
            <span className="text-brand-500 text-xs font-bold uppercase tracking-wider">
              FRESH IN THE WAREHOUSE
            </span>
            <h2 className="font-display font-extrabold text-3xl text-brand-text uppercase tracking-wider">
              NEW ARRIVALS
            </h2>
          </div>
          <Link
            href="/new-arrivals"
            aria-label="View all new arrival shoes"
            className="text-xs font-bold text-brand-muted hover:text-brand-500 uppercase flex items-center gap-1 transition-colors"
          >
            VIEW ALL DROPS <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* FEATURED BRANDS */}
      <section className="py-16 bg-brand-card border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-display font-extrabold text-xl text-brand-text uppercase tracking-widest mb-10">
            FEATURED AUTHORIZED BRANDS
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
            {["Nike", "Adidas", "New Balance", "Yeezy", "Puma", "Converse"].map((bName) => (
              <Link
                key={bName}
                href={`/shop?brand=${encodeURIComponent(bName.toLowerCase().replace(" ", "-"))}`}
                aria-label={`Shop ${bName} shoes`}
                className="bg-brand-dark hover:bg-brand-cardHover border border-brand-border p-6 rounded-2xl flex items-center justify-center text-center group transition-all"
              >
                <span className="font-display font-extrabold text-lg text-brand-muted group-hover:text-brand-500 uppercase tracking-wider">
                  {bName}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CUSTOMER REVIEWS */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <h2 className="font-display font-extrabold text-3xl text-brand-text uppercase tracking-wider">
            VERIFIED BUYER REVIEWS
          </h2>
          <p className="text-xs text-brand-muted">See what shoe collectors across Pakistan say about SOLE ARCHIVE</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              name: "Bilal Ahmad",
              city: "Karachi",
              rating: 5,
              comment: "Ordered the Air Jordan 1 Mocha. Arrived in 2 days via TCS with authentic box & tags. Extremely impressed!",
              shoe: "Air Jordan 1 Dark Mocha",
            },
            {
              name: "Zainab Malik",
              city: "Islamabad",
              rating: 5,
              comment: "Puma RS-X size 7 fits perfectly! Great customer service and easy COD checkout process.",
              shoe: "Puma RS-X3 Puzzle",
            },
            {
              name: "Kamran Sheikh",
              city: "Lahore",
              rating: 5,
              comment: "100% authentic Dunk Low Panda. The order tracking timeline kept me updated step-by-step.",
              shoe: "Nike Dunk Low Panda",
            },
          ].map((rev, idx) => (
            <div key={idx} className="bg-brand-card border border-brand-border p-6 rounded-2xl space-y-4 shadow-lg">
              <div className="flex items-center gap-1 text-amber-400" aria-label={`Rating: ${rev.rating} out of 5 stars`}>
                {[...Array(rev.rating)].map((_, i) => (
                  <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-xs text-brand-muted leading-relaxed italic">&ldquo;{rev.comment}&rdquo;</p>
              <div className="pt-3 border-t border-brand-border flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-brand-text block">{rev.name}</span>
                  <span className="text-[10px] text-brand-muted">{rev.city}</span>
                </div>
                <span className="text-[10px] text-brand-500 font-mono font-bold bg-brand-500/10 px-2 py-0.5 rounded">
                  {rev.shoe}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
