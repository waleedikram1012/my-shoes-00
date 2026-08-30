import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cleanImageUrls, computeProductSaleState } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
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
      // Strictly filter products with CURRENTLY active sales:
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
        take: 4,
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

    return NextResponse.json({
      newArrivals: sanitize(newArrivals),
      saleItems: sanitize(saleItems),
      featuredItems: sanitize(featuredItems),
    });
  } catch (error: any) {
    console.error("Homepage aggregated fetch error:", error);
    return NextResponse.json({ error: "Failed to load homepage data" }, { status: 500 });
  }
}
