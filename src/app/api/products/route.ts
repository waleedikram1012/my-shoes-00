import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cleanImageUrls, computeProductSaleState } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const gender = searchParams.get("gender") || "";
    const brand = searchParams.get("brand") || "";
    const size = searchParams.get("size") || "";
    const color = searchParams.get("color") || "";
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const rating = searchParams.get("rating");
    const inStock = searchParams.get("inStock");
    const isNewArrival = searchParams.get("isNewArrival");
    const isSale = searchParams.get("isSale");
    const isFeatured = searchParams.get("isFeatured");
    const sort = searchParams.get("sort") || "newest";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");

    const now = new Date();

    const where: any = {
      isPublished: true,
    };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { tags: { contains: search } },
        { brand: { name: { contains: search } } },
        { category: { name: { contains: search } } },
      ];
    }

    if (category) {
      where.category = { slug: category };
    }

    if (brand) {
      where.brand = { slug: brand };
    }

    if (gender) {
      where.gender = { equals: gender.toUpperCase() };
    }

    if (isNewArrival === "true") {
      where.isNewArrival = true;
    }

    // AUTOMATIC DATE-BASED SALE FILTERING:
    // Only return products where sale is CURRENTLY active (now >= saleStart && now < saleEnd)
    if (isSale === "true") {
      where.isSale = true;
      where.salePrice = { not: null, gt: 0 };
      where.AND = [
        { OR: [{ saleStart: null }, { saleStart: { lte: now } }] },
        { OR: [{ saleEnd: null }, { saleEnd: { gt: now } }] },
      ];
    }

    if (isFeatured === "true") {
      where.isFeatured = true;
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    if (rating) {
      where.rating = { gte: parseFloat(rating) };
    }

    // Filter by variant size or color or stock
    if (size || color || inStock === "true") {
      where.variants = {
        some: {
          ...(size ? { size } : {}),
          ...(color ? { color: { contains: color } } : {}),
          ...(inStock === "true" ? { stock: { gt: 0 } } : {}),
        },
      };
    }

    // Ordering
    let orderBy: any = { createdAt: "desc" };
    if (sort === "price-low") orderBy = { price: "asc" };
    if (sort === "price-high") orderBy = { price: "desc" };
    if (sort === "rating") orderBy = { rating: "desc" };
    if (sort === "popular") orderBy = { reviewCount: "desc" };

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          brand: { select: { id: true, name: true, slug: true } },
          category: { select: { id: true, name: true, slug: true } },
          variants: true,
        },
      }),
    ]);

    const sanitizedProducts = products.map((p) => {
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

    return NextResponse.json(
      {
        products: sanitizedProducts,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit) || 1,
        },
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  } catch (error: any) {
    console.error("GET products error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}
