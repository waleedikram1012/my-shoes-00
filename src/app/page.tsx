import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HomeClient from "@/components/home/HomeClient";
import { prisma } from "@/lib/prisma";
import { cleanImageUrls, computeProductSaleState } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "SOLE ARCHIVE® | Pakistan's Premier Authentic Sneaker Destination",
  description:
    "Shop 100% genuine sneakers, limited-time 24-hour flash offers, retro athletic shoes, and streetwear from Nike, Adidas, New Balance, Puma, and more.",
};

async function getHomepageData() {
  try {
    const now = new Date();

    const [newArrivals, saleItems, featuredItems] = await Promise.all([
      prisma.product.findMany({
        where: { isPublished: true, isNewArrival: true },
        take: 4,
        orderBy: { createdAt: "desc" },
        include: {
          brand: { select: { id: true, name: true, slug: true } },
          category: { select: { id: true, name: true, slug: true } },
          variants: true,
        },
      }),
      // Strictly query products with CURRENTLY active 24-hour flash sales
      prisma.product.findMany({
        where: {
          isPublished: true,
          isSale: true,
          salePrice: { not: null, gt: 0 },
          AND: [
            { OR: [{ saleStart: null }, { saleStart: { lte: now } }] },
            { OR: [{ saleEnd: null }, { saleEnd: { gt: now } }] },
          ],
        },
        take: 8,
        orderBy: { createdAt: "desc" },
        include: {
          brand: { select: { id: true, name: true, slug: true } },
          category: { select: { id: true, name: true, slug: true } },
          variants: true,
        },
      }),
      prisma.product.findMany({
        where: { isPublished: true, isFeatured: true },
        take: 4,
        orderBy: { createdAt: "desc" },
        include: {
          brand: { select: { id: true, name: true, slug: true } },
          category: { select: { id: true, name: true, slug: true } },
          variants: true,
        },
      }),
    ]);

    const sanitize = (list: any[]) =>
      list.map((p) => {
        const saleInfo = computeProductSaleState(p);
        return {
          ...p,
          price: saleInfo.currentPrice,
          originalPrice: saleInfo.originalPrice,
          discount: saleInfo.discountPercentage,
          isSale: saleInfo.isSaleActive,
          saleStart: saleInfo.saleStart,
          saleEnd: saleInfo.saleEnd,
          images: JSON.stringify(cleanImageUrls(p.images)),
        };
      });

    return {
      newArrivals: sanitize(newArrivals),
      saleItems: sanitize(saleItems),
      featuredItems: sanitize(featuredItems),
    };
  } catch (error) {
    console.error("Homepage server pre-render error:", error);
    return {
      newArrivals: [],
      saleItems: [],
      featuredItems: [],
    };
  }
}

export default async function HomePage() {
  const data = await getHomepageData();

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />
      <main className="flex-1">
        <HomeClient
          initialNewArrivals={data.newArrivals}
          initialSaleItems={data.saleItems}
          initialFeaturedItems={data.featuredItems}
        />
      </main>
      <Footer />
    </div>
  );
}
