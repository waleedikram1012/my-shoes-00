"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import SizeGuideModal from "@/components/SizeGuideModal";
import { formatPrice, cleanImageUrls } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import {
  Heart,
  Star,
  ShoppingBag,
  Ruler,
  ShieldCheck,
  Truck,
  RefreshCw,
  Minus,
  Plus,
  Check,
  AlertCircle,
  MessageSquare,
} from "lucide-react";
import toast from "react-hot-toast";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = params.slug as string;

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { user } = useAuth();

  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Selected state
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  // Tab state
  const [activeTab, setActiveTab] = useState<"desc" | "specs" | "shipping" | "reviews">("desc");

  // Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/products/${slug}`);
        const data = await res.json();
        if (!res.ok || !data.product) {
          toast.error("Product not found");
          return;
        }
        setProduct(data.product);
        setRelatedProducts(data.relatedProducts || []);

        // Default selections (honoring any color passed from product card)
        if (data.product.variants && data.product.variants.length > 0) {
          const queryColor = searchParams.get("color");
          const matchedByQuery = queryColor
            ? data.product.variants.find(
                (v: any) => v.color.trim().toLowerCase() === queryColor.trim().toLowerCase()
              )
            : null;

          const activeVariant =
            matchedByQuery ||
            data.product.variants.find((v: any) => v.stock > 0) ||
            data.product.variants[0];

          setSelectedColor(activeVariant.color);
          setSelectedSize(activeVariant.size);

          if (activeVariant.image) {
            const parsedImgs = cleanImageUrls(data.product.images);
            const imgIdx = parsedImgs.findIndex((img) => img === activeVariant.image);
            if (imgIdx > -1) {
              setSelectedImageIndex(imgIdx);
            }
          }
        }
      } catch (error) {
        console.error("Product detail error:", error);
      } finally {
        setIsLoading(false);
      }
    }

    if (slug) loadProduct();
  }, [slug, searchParams]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-dark flex flex-col">
        <Navbar />
        <div className="flex-1 max-w-7xl mx-auto px-4 py-20 w-full animate-pulse space-y-8">
          <div className="h-96 bg-brand-card rounded-3xl" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center text-white space-y-4">
        <Navbar />
        <h2 className="text-2xl font-bold uppercase">PRODUCT NOT FOUND</h2>
        <button onClick={() => router.push("/shop")} className="bg-brand-500 text-black px-6 py-3 font-bold rounded-xl text-xs">
          BACK TO SHOP
        </button>
      </div>
    );
  }

  // Parse and combine product images and variant specific images
  const baseImages: string[] = cleanImageUrls(product.images);
  const variants = product.variants || [];
  const variantImages: string[] = variants.map((v: any) => v.image).filter(Boolean);
  const images: string[] = Array.from(new Set([...baseImages, ...variantImages]));

  // Unique colors
  const uniqueColors = Array.from(new Set(variants.map((v: any) => v.color)));

  // Available sizes for currently selected color
  const colorVariants = variants.filter((v: any) => !selectedColor || v.color === selectedColor);
  const availableSizes = colorVariants.map((v: any) => v.size);

  // Selected variant instance
  const selectedVariant = variants.find(
    (v: any) => v.color === selectedColor && v.size === selectedSize
  );

  const currentStock = selectedVariant ? selectedVariant.stock : 0;
  const isOutOfStock = currentStock === 0;

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error("Please select a shoe size!");
      return;
    }
    if (isOutOfStock) {
      toast.error("Selected size is currently out of stock!");
      return;
    }

    const activeColorVariant = variants.find((v: any) => v.color === selectedColor && v.image);
    const itemImage = selectedVariant?.image || activeColorVariant?.image || images[selectedImageIndex] || images[0];

    addToCart({
      productId: product.id,
      productName: product.name,
      slug: product.slug,
      brandName: product.brand?.name,
      price: product.price,
      originalPrice: product.originalPrice,
      image: itemImage,
      variantId: selectedVariant?.id,
      size: selectedSize,
      color: selectedColor || "Standard",
      quantity,
      maxStock: currentStock,
    });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push("/checkout");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please log in to submit a review");
      router.push("/login");
      return;
    }
    setIsSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to submit review");
        return;
      }
      toast.success("Review submitted! Thank you!");
      setReviewComment("");
      // Refresh page data
      const prodRes = await fetch(`/api/products/${slug}`);
      const updatedData = await prodRes.json();
      setProduct(updatedData.product);
    } catch (err) {
      toast.error("An error occurred");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-16">
        {/* Top Product Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Left Column: Image Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-square w-full bg-brand-card rounded-3xl overflow-hidden border border-brand-border acid-glow">
              <Image
                src={images[selectedImageIndex] || images[0]}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              {product.isSale && product.discount > 0 && (
                <span className="absolute top-4 left-4 bg-rose-600 text-white font-extrabold text-xs uppercase px-3 py-1 rounded-full shadow">
                  {product.discount}% OFF SALE
                </span>
              )}
            </div>

            {/* Thumbnail Strip */}
            {images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-2 custom-scrollbar">
                {images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                      selectedImageIndex === idx
                        ? "border-brand-500 scale-105 shadow-md"
                        : "border-brand-border opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image src={imgUrl} alt="Thumbnail" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Buying Details */}
          <div className="space-y-6">
            <div>
              <span className="text-brand-500 font-extrabold text-xs uppercase tracking-widest">
                {product.brand?.name || "SOLE ARCHIVE"}
              </span>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-brand-text uppercase tracking-tight mt-1">
                {product.name}
              </h1>
              <p className="text-xs text-brand-muted mt-1">SKU: {product.sku}</p>

              {/* Rating */}
              <div className="flex items-center gap-2 mt-3">
                <div className="flex items-center gap-1 text-amber-400 font-bold text-sm">
                  <Star size={16} className="fill-amber-400 text-amber-400" />
                  <span>{product.rating.toFixed(1)}</span>
                </div>
                <span className="text-brand-muted text-xs">•</span>
                <span className="text-xs text-brand-muted underline font-semibold">
                  {product.reviewCount} customer reviews
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 border-y border-brand-border py-4">
              <span className="text-3xl font-extrabold text-brand-text">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-lg text-brand-muted line-through font-semibold">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>

            {/* Stock Alert Status */}
            <div>
              {isOutOfStock ? (
                <div className="flex items-center gap-2 text-rose-500 text-xs font-bold bg-rose-500/10 p-3 rounded-xl border border-rose-500/20">
                  <AlertCircle size={16} /> OUT OF STOCK
                </div>
              ) : currentStock <= 3 ? (
                <div className="flex items-center gap-2 text-amber-400 text-xs font-bold bg-amber-500/10 p-3 rounded-xl border border-amber-500/20">
                  <AlertCircle size={16} /> LOW STOCK: Only {currentStock} pair(s) left!
                </div>
              ) : (
                <div className="flex items-center gap-2 text-emerald-500 text-xs font-bold bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
                  <Check size={16} /> IN STOCK ({currentStock} available)
                </div>
              )}
            </div>

            {/* Color Swatches */}
            {uniqueColors.length > 0 && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-brand-text uppercase tracking-wider">
                  Color: <span className="text-brand-text underline">{selectedColor}</span>
                </label>
                <div className="flex items-center gap-3">
                  {uniqueColors.map((colorName: any) => {
                    const matchedVar = variants.find((v: any) => v.color === colorName);
                    const cCode = matchedVar?.colorCode || "#000";
                    const isSelected = selectedColor === colorName;
                    return (
                      <button
                        key={colorName}
                        onClick={() => {
                          setSelectedColor(colorName);
                          if (matchedVar?.image) {
                            const imgIdx = images.findIndex((img) => img === matchedVar.image);
                            if (imgIdx > -1) {
                              setSelectedImageIndex(imgIdx);
                            }
                          }
                        }}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
                          isSelected
                            ? "border-brand-500 bg-brand-500/20 text-brand-500"
                            : "border-brand-border text-brand-text hover:border-brand-text"
                        }`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full border border-black/20 shadow-xs" style={{ backgroundColor: cCode }} />
                        <span>{colorName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-brand-text uppercase tracking-wider">
                  Select Size (US)
                </label>
                <button
                  onClick={() => setIsSizeGuideOpen(true)}
                  className="text-xs text-brand-500 hover:underline flex items-center gap-1 font-bold"
                >
                  <Ruler size={14} /> Size Guide
                </button>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                {["6", "7", "8", "9", "10", "11", "12"].map((s) => {
                  const variantObj = colorVariants.find((v: any) => v.size === s);
                  const isAvailable = variantObj && variantObj.stock > 0;
                  const isSelected = selectedSize === s;

                  return (
                    <button
                      key={s}
                      disabled={!isAvailable}
                      onClick={() => setSelectedSize(s)}
                      className={`py-3 rounded-xl font-bold text-xs border transition-all ${
                        isSelected
                          ? "bg-brand-500 text-black border-brand-500 shadow-lg"
                          : isAvailable
                          ? "border-brand-border text-brand-text hover:border-brand-500 bg-brand-card"
                          : "border-brand-border/40 text-brand-muted/40 bg-brand-dark/40 cursor-not-allowed line-through"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Controls */}
            <div className="flex items-center gap-4">
              <label className="text-xs font-bold text-brand-text uppercase tracking-wider">
                Quantity:
              </label>
              <div className="flex items-center border border-brand-border rounded-xl bg-brand-card">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-brand-text hover:text-brand-500"
                >
                  <Minus size={14} />
                </button>
                <span className="px-4 font-bold text-sm text-brand-text">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(currentStock || 1, quantity + 1))}
                  aria-label="Increase quantity"
                  className="p-2.5 text-brand-text hover:text-brand-500"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="flex-1 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-black font-extrabold text-xs uppercase py-4 rounded-xl shadow-xl acid-glow flex items-center justify-center gap-2"
              >
                <ShoppingBag size={18} /> ADD TO CART
              </button>
              <button
                disabled={isOutOfStock}
                onClick={handleBuyNow}
                className="flex-1 bg-brand-card hover:bg-brand-border border border-brand-border disabled:opacity-50 text-brand-text font-extrabold text-xs uppercase py-4 rounded-xl flex items-center justify-center gap-2"
              >
                BUY NOW
              </button>
              <button
                onClick={() => toggleWishlist(product.id)}
                className="p-4 rounded-xl border border-brand-border bg-brand-card text-brand-text hover:text-rose-500 transition-colors"
                title="Wishlist"
                aria-label="Toggle wishlist"
              >
                <Heart size={20} className={isInWishlist(product.id) ? "fill-rose-500 text-rose-500" : ""} />
              </button>
            </div>

            {/* Guarantee Callouts */}
            <div className="grid grid-cols-3 gap-3 border-t border-brand-border pt-6 text-[11px] text-brand-muted font-medium">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-brand-500" />
                <span>100% Authentic</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck size={16} className="text-brand-500" />
                <span>Express COD</span>
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw size={16} className="text-brand-500" />
                <span>7 Days Exchange</span>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Information Tabs */}
        <div className="border-t border-brand-border pt-12">
          <div className="flex items-center gap-6 border-b border-brand-border pb-4 overflow-x-auto">
            {[
              { key: "desc", label: "Description" },
              { key: "specs", label: "Specifications & Material" },
              { key: "shipping", label: "Shipping & Returns" },
              { key: "reviews", label: `Customer Reviews (${product.reviews?.length || 0})` },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`text-xs font-bold uppercase tracking-wider pb-2 border-b-2 transition-all whitespace-nowrap ${
                  activeTab === tab.key
                    ? "border-brand-500 text-brand-500 font-extrabold"
                    : "border-transparent text-brand-muted hover:text-brand-text"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="py-6 text-sm text-brand-text leading-relaxed">
            {activeTab === "desc" && (
              <div className="space-y-4">
                <p>{product.description || "Premium handcrafted footwear engineered with top-tier materials."}</p>
              </div>
            )}

            {activeTab === "specs" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-lg">
                <div className="bg-brand-card p-4 rounded-xl border border-brand-border">
                  <span className="text-xs font-bold text-brand-muted block uppercase">Material</span>
                  <span className="font-bold text-brand-text text-sm">{product.material || "Genuine Leather & Suede"}</span>
                </div>
                <div className="bg-brand-card p-4 rounded-xl border border-brand-border">
                  <span className="text-xs font-bold text-brand-muted block uppercase">Gender</span>
                  <span className="font-bold text-brand-text text-sm">{product.gender}</span>
                </div>
              </div>
            )}

            {activeTab === "shipping" && (
              <div className="space-y-3 text-xs text-brand-text">
                <p>• Standard Express Delivery across Pakistan within 2 to 4 business days.</p>
                <p>• Cash on Delivery (COD) available for all cities (Karachi, Lahore, Islamabad, etc.).</p>
                <p>• Hassle-free 7 days return & exchange policy provided pair is unworn with original box tags.</p>
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="space-y-8">
                {/* Submit Review Form */}
                <form onSubmit={handleReviewSubmit} className="bg-brand-card border border-brand-border p-6 rounded-2xl space-y-4 max-w-xl">
                  <h4 className="font-bold text-brand-text uppercase text-sm">Write a Customer Review</h4>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-brand-muted">Rating:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="text-amber-400 focus:outline-none"
                      >
                        <Star size={18} className={star <= reviewRating ? "fill-amber-400" : "text-brand-muted/40"} />
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={3}
                    placeholder="Share your experience regarding sizing, comfort, and authenticity..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    required
                    className="w-full bg-brand-dark border border-brand-border text-brand-text text-xs rounded-xl p-3 focus:outline-none focus:border-brand-500"
                  />

                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="bg-brand-500 hover:bg-brand-600 text-black font-bold uppercase text-xs px-6 py-2.5 rounded-xl transition-colors"
                  >
                    SUBMIT REVIEW
                  </button>
                </form>

                {/* Existing Reviews List */}
                <div className="space-y-4">
                  {product.reviews?.length === 0 ? (
                    <p className="text-xs text-brand-muted">No reviews yet for this sneaker. Be the first to review!</p>
                  ) : (
                    product.reviews?.map((rev: any) => (
                      <div key={rev.id} className="bg-brand-card border border-brand-border p-4 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-brand-text text-xs">{rev.userName}</span>
                          <div className="flex items-center text-amber-400">
                            {[...Array(rev.rating)].map((_, i) => (
                              <Star key={i} size={14} className="fill-amber-400" />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-brand-muted italic">&quot;{rev.comment}&quot;</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Related Products */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-brand-border pt-12">
            <h3 className="font-display font-extrabold text-2xl text-brand-text uppercase tracking-wider mb-8">
              YOU MAY ALSO LIKE
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relProd) => (
                <ProductCard key={relProd.id} product={relProd} />
              ))}
            </div>
          </div>
        )}
      </main>

      <SizeGuideModal isOpen={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} />
      <Footer />
    </div>
  );
}
