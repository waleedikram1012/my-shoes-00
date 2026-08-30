import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cleanImageUrls, computeProductSaleState } from "@/lib/utils";

export async function GET(
  req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const slug = params.slug;

    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        brand: true,
        category: true,
        variants: true,
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
          take: 20,
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Fetch related products (same category or brand)
    const relatedProducts = await prisma.product.findMany({
      where: {
        isPublished: true,
        id: { not: product.id },
        OR: [
          { categoryId: product.categoryId },
          { brandId: product.brandId },
        ],
      },
      take: 4,
      include: {
        brand: true,
        category: true,
        variants: true,
      },
    });

    const saleInfo = computeProductSaleState(product);
    const sanitizedProduct = {
      ...product,
      price: saleInfo.currentPrice,
      originalPrice: saleInfo.originalPrice,
      discount: saleInfo.discountPercentage,
      isSale: saleInfo.isSaleActive,
      saleStart: saleInfo.saleStart,
      saleEnd: saleInfo.saleEnd,
      images: JSON.stringify(cleanImageUrls(product.images)),
    };
    const sanitizedRelated = relatedProducts.map((p) => {
      const relSale = computeProductSaleState(p);
      return {
        ...p,
        price: relSale.currentPrice,
        originalPrice: relSale.originalPrice,
        discount: relSale.discountPercentage,
        isSale: relSale.isSaleActive,
        saleStart: relSale.saleStart,
        saleEnd: relSale.saleEnd,
        images: JSON.stringify(cleanImageUrls(p.images)),
      };
    });

    return NextResponse.json({ product: sanitizedProduct, relatedProducts: sanitizedRelated });
  } catch (error: any) {
    console.error("GET product by slug error:", error);
    return NextResponse.json({ error: "Failed to fetch product detail" }, { status: 500 });
  }
}
