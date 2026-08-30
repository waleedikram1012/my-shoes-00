"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatPrice, cleanImageUrls, getOptimizedImageUrl, computeProductSaleState } from "@/lib/utils";
import { useWishlist } from "@/context/WishlistContext";
import { Heart, Star, ShoppingBag, Flame } from "lucide-react";

export interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    regularPrice?: number | null;
    salePrice?: number | null;
    saleStart?: string | Date | null;
    saleEnd?: string | Date | null;
    originalPrice?: number | null;
    discount?: number | null;
    images: string; // JSON string
    rating: number;
    reviewCount: number;
    isNewArrival?: boolean;
    isSale?: boolean;
    brand?: { name: string } | null;
    variants?: Array<{ color: string; colorCode: string; stock: number; image?: string | null }>;
  };
  priority?: boolean;
}

export default function ProductCard({ product, priority = false }: ProductCardProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();

  const isLiked = isInWishlist(product.id);

  // Compute real-time sale state (strictly validates current date against saleStart & saleEnd)
  const saleInfo = computeProductSaleState(product);

  const imageList = cleanImageUrls(product.images);
  const defaultImage = imageList[0];

  // Extract distinct color variants with corresponding variant image
  const uniqueVariants = useMemo(() => {
    const map = new Map<string, { color: string; colorCode: string; image?: string | null }>();
    (product.variants || []).forEach((v) => {
      const key = v.color.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          color: v.color,
          colorCode: v.colorCode || "#000000",
          image: v.image || null,
        });
      }
    });
    return Array.from(map.values()).slice(0, 5);
  }, [product.variants]);

  const [selectedColor, setSelectedColor] = useState<string>(
    uniqueVariants.length > 0 ? uniqueVariants[0].color : ""
  );

  const [activeImage, setActiveImage] = useState<string>(() => {
    if (uniqueVariants.length > 0 && uniqueVariants[0].image) {
      return uniqueVariants[0].image;
    }
    return defaultImage;
  });

  const handleColorSelect = (
    e: React.MouseEvent,
    variant: { color: string; image?: string | null }
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedColor(variant.color);
    if (variant.image && variant.image.trim()) {
      setActiveImage(variant.image);
    }
  };

  // Card thumbnail optimized for size & quality
  const optimizedCardImage = getOptimizedImageUrl(activeImage, 600, 75);

  // Propagate selected color directly to product detail page
  const detailHref = selectedColor
    ? `/product/${product.slug}?color=${encodeURIComponent(selectedColor)}`
    : `/product/${product.slug}`;

  return (
    <div className="group relative bg-brand-card border border-brand-border rounded-2xl overflow-hidden hover:border-brand-500/50 transition-all duration-300 flex flex-col acid-glow">
      {/* Dynamic Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 pointer-events-none">
        {saleInfo.isSaleActive && saleInfo.discountPercentage > 0 && (
          <span className="bg-rose-600 text-white text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full tracking-wider shadow-md flex items-center gap-1">
            <Flame size={10} className="fill-white" />
            {saleInfo.discountPercentage}% OFF
          </span>
        )}
        {product.isNewArrival && (
          <span className="bg-brand-500 text-black text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider shadow">
            NEW DROP
          </span>
        )}
      </div>

      {/* Wishlist Button with accessible name and touch target */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleWishlist(product.id);
        }}
        className="absolute top-3 right-3 z-10 bg-brand-card/90 backdrop-blur-md p-2.5 rounded-full border border-brand-border text-brand-muted hover:text-rose-500 transition-colors shadow"
        aria-label={isLiked ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
      >
        <Heart size={16} className={isLiked ? "fill-rose-500 text-rose-500" : ""} />
      </button>

      {/* Product Image Link with responsive sizing and LCP priority handling */}
      <Link
        href={detailHref}
        className="relative aspect-square w-full bg-brand-dark overflow-hidden block"
        aria-label={`View ${product.name}`}
      >
        <Image
          src={optimizedCardImage}
          alt={`${product.name}${selectedColor ? ` in ${selectedColor}` : ""}`}
          fill
          priority={priority}
          loading={priority ? "eager" : "lazy"}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </Link>

      {/* Card Info */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs text-brand-muted mb-1">
            <span className="font-semibold uppercase tracking-wider text-brand-500">
              {product.brand?.name || "SOLE ARCHIVE"}
            </span>
            {/* Rating Stars */}
            <div className="flex items-center gap-1 text-amber-400 font-bold" aria-label={`Rating: ${product.rating.toFixed(1)} out of 5`}>
              <Star size={12} className="fill-amber-400 text-amber-400" />
              <span>{product.rating.toFixed(1)}</span>
              <span className="text-brand-muted text-[10px]">({product.reviewCount})</span>
            </div>
          </div>

          <Link href={detailHref} className="block">
            <h3 className="text-sm font-bold text-brand-text group-hover:text-brand-500 line-clamp-1 transition-colors">
              {product.name}
            </h3>
          </Link>
        </div>

        {/* Interactive Clickable Color Swatches */}
        {uniqueVariants.length > 0 && (
          <div className="space-y-1">
            <div
              role="radiogroup"
              aria-label={`Color variants for ${product.name}`}
              className="flex items-center gap-1 py-0.5"
            >
              {uniqueVariants.map((v) => {
                const isSelected = selectedColor.toLowerCase() === v.color.toLowerCase();
                return (
                  <button
                    key={v.color}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={`Select ${v.color} color`}
                    onClick={(e) => handleColorSelect(e, v)}
                    className={`relative p-1 rounded-full transition-all flex items-center justify-center ${
                      isSelected
                        ? "scale-110"
                        : "hover:scale-105 opacity-70 hover:opacity-100"
                    }`}
                    style={{ minWidth: "28px", minHeight: "28px" }}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full block border transition-all ${
                        isSelected
                          ? "border-brand-500 ring-2 ring-brand-500/50"
                          : "border-brand-border"
                      }`}
                      style={{ backgroundColor: v.colorCode }}
                    />
                  </button>
                );
              })}
            </div>
            {selectedColor && (
              <span className="text-[10px] text-brand-muted font-medium block truncate">
                Color: <strong className="text-brand-text">{selectedColor}</strong>
              </span>
            )}
          </div>
        )}

        {/* Pricing & CTA */}
        <div className="flex items-center justify-between pt-2 border-t border-brand-border/60">
          <div>
            <div className="text-base font-extrabold text-brand-text">
              {formatPrice(saleInfo.currentPrice)}
            </div>
            {saleInfo.originalPrice && (
              <div className="text-xs text-brand-muted line-through">
                {formatPrice(saleInfo.originalPrice)}
              </div>
            )}
          </div>

          <Link
            href={detailHref}
            aria-label={`View details and select size for ${product.name}`}
            className="bg-brand-500 hover:bg-brand-600 text-black p-2 rounded-xl transition-colors font-bold text-xs flex items-center gap-1 shadow-sm"
          >
            <ShoppingBag size={16} />
            <span className="hidden sm:inline">VIEW</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
