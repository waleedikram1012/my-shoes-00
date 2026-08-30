import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(price).replace("PKR", "Rs.");
}

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
}

export const DEFAULT_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1552346154-21d32810aba3?q=80&w=800&fit=crop";

/**
 * Validates whether a given URL is a direct, usable image URL.
 * Rejects Google Images search/redirect URLs like google.com/imgres.
 */
export function isValidDirectImageUrl(url: string | null | undefined): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://") && !trimmed.startsWith("/")) {
    return false;
  }
  if (trimmed.includes("google.com/imgres") || trimmed.includes("google.co") || trimmed.includes("gstatic.com")) {
    return false;
  }
  return true;
}

/**
 * Extracts the real direct image URL if given a Google Images redirect URL
 * or falls back to a clean default image.
 */
export function extractDirectImageUrl(url: string | null | undefined): string {
  if (!url || typeof url !== "string") {
    return DEFAULT_PRODUCT_IMAGE;
  }

  const trimmed = url.trim();
  if (!trimmed) {
    return DEFAULT_PRODUCT_IMAGE;
  }

  // Handle Google Images search / redirect URLs
  if (trimmed.includes("google.") && (trimmed.includes("/imgres") || trimmed.includes("imgurl="))) {
    try {
      const parsed = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
      const directUrl = parsed.searchParams.get("imgurl") || parsed.searchParams.get("url");
      if (directUrl && isValidDirectImageUrl(directUrl)) {
        return decodeURIComponent(directUrl);
      }
    } catch {
      const match = trimmed.match(/[?&]imgurl=([^&]+)/i) || trimmed.match(/[?&]url=([^&]+)/i);
      if (match && match[1]) {
        const decoded = decodeURIComponent(match[1]);
        if (isValidDirectImageUrl(decoded)) return decoded;
      }
    }
  }

  // Reject any lingering Google redirect or thumbnail domains that aren't real images
  if (trimmed.includes("google.com") || trimmed.includes("gstatic.com")) {
    return DEFAULT_PRODUCT_IMAGE;
  }

  return trimmed;
}

/**
 * Generates an optimized image URL for Unsplash or remote images.
 * Prevents downloading 3000px+ images to display 300px product cards.
 */
export function getOptimizedImageUrl(url: string, width: number = 600, quality: number = 75): string {
  const direct = extractDirectImageUrl(url);
  if (!direct) return DEFAULT_PRODUCT_IMAGE;

  // Optimize Unsplash images with URL parameters
  if (direct.includes("images.unsplash.com") || direct.includes("plus.unsplash.com")) {
    try {
      const parsed = new URL(direct);
      parsed.searchParams.set("w", width.toString());
      parsed.searchParams.set("q", quality.toString());
      parsed.searchParams.set("auto", "format");
      parsed.searchParams.set("fit", "crop");
      return parsed.toString();
    } catch {
      return direct;
    }
  }

  return direct;
}

/**
 * Sanitizes and parses an array or JSON string of image URLs into clean direct image URLs.
 */
export function cleanImageUrls(images: string | string[] | null | undefined): string[] {
  let list: string[] = [];

  if (!images) {
    return [DEFAULT_PRODUCT_IMAGE];
  }

  if (Array.isArray(images)) {
    list = images;
  } else if (typeof images === "string") {
    try {
      const parsed = JSON.parse(images);
      if (Array.isArray(parsed)) {
        list = parsed;
      } else if (typeof parsed === "string" && parsed.trim()) {
        list = [parsed];
      } else {
        list = [images];
      }
    } catch {
      list = [images];
    }
  }

  const cleaned = list
    .map((img) => extractDirectImageUrl(img))
    .filter((img) => img && !img.includes("google.com") && !img.includes("gstatic.com"));

  return cleaned.length > 0 ? cleaned : [DEFAULT_PRODUCT_IMAGE];
}

export interface ProductSaleCalculation {
  currentPrice: number;
  originalPrice: number | null;
  discountPercentage: number;
  isSaleActive: boolean;
  saleStart: string | null;
  saleEnd: string | null;
}

/**
 * Computes whether a product is currently on sale based on the current date/time.
 * If active: returns salePrice as currentPrice, regular price as originalPrice, and discount percentage.
 * If expired or inactive: returns regularPrice as currentPrice and isSaleActive = false.
 * Completely automatic without requiring admin manual toggles!
 */
export function computeProductSaleState(product: {
  price: number;
  regularPrice?: number | null;
  salePrice?: number | null;
  saleStart?: string | Date | null;
  saleEnd?: string | Date | null;
  isSale?: boolean;
  originalPrice?: number | null;
  discount?: number | null;
}): ProductSaleCalculation {
  const now = new Date();
  const regPrice =
    product.regularPrice && product.regularPrice > 0
      ? product.regularPrice
      : product.originalPrice && product.originalPrice > product.price
      ? product.originalPrice
      : product.price;

  const sPrice = product.salePrice != null && product.salePrice > 0 ? product.salePrice : null;

  let isSaleActive = false;

  if (product.isSale && sPrice !== null && sPrice < regPrice) {
    const startValid = !product.saleStart || new Date(product.saleStart) <= now;
    const endValid = !product.saleEnd || new Date(product.saleEnd) > now;
    isSaleActive = startValid && endValid;
  }

  if (isSaleActive && sPrice !== null) {
    const discount = Math.max(1, Math.round(((regPrice - sPrice) / regPrice) * 100));
    return {
      currentPrice: sPrice,
      originalPrice: regPrice,
      discountPercentage: discount,
      isSaleActive: true,
      saleStart: product.saleStart ? new Date(product.saleStart).toISOString() : null,
      saleEnd: product.saleEnd ? new Date(product.saleEnd).toISOString() : null,
    };
  }

  // Not on active sale
  return {
    currentPrice: regPrice,
    originalPrice: null,
    discountPercentage: 0,
    isSaleActive: false,
    saleStart: product.saleStart ? new Date(product.saleStart).toISOString() : null,
    saleEnd: product.saleEnd ? new Date(product.saleEnd).toISOString() : null,
  };
}
