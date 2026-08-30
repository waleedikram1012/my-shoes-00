import React, { Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ShopClient from "@/components/shop/ShopClient";
import { prisma } from "@/lib/prisma";
import { computeProductSaleState, cleanImageUrls } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function getInitialShopData(searchParams: { [key: string]: string | undefined }) {
  try {
    const [categories, brands] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        select: { id: true, name: true, slug: true },
        orderBy: { name: "asc" },
      }),
      prisma.brand.findMany({
        where: { isActive: true },
        select: { id: true, name: true, slug: true },
        orderBy: { name: "asc" },
      }),
    ]);

    const categorySlug = searchParams.category;
    const brandSlug = searchParams.brand;
    const gender = searchParams.gender;
    const search = searchParams.search;

    const where: any = { isPublished: true };
    if (categorySlug) where.category = { slug: categorySlug };
    if (brandSlug) where.brand = { slug: brandSlug };
    if (gender) where.gender = gender.toUpperCase();
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { brand: { name: { contains: search } } },
      ];
    }

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 12,
        include: {
          brand: { select: { name: true } },
          category: { select: { name: true, slug: true } },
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
        saleStart: saleInfo.saleStart ? new Date(saleInfo.saleStart).toISOString() : null,
        saleEnd: saleInfo.saleEnd ? new Date(saleInfo.saleEnd).toISOString() : null,
        images: JSON.stringify(cleanImageUrls(p.images)),
      };
    });

    return {
      categories,
      brands,
      initialProducts: sanitizedProducts,
      initialPagination: {
        total,
        page: 1,
        totalPages: Math.ceil(total / 12) || 1,
      },
    };
  } catch (err) {
    console.error("Shop server pre-render error:", err);
    return {
      categories: [],
      brands: [],
      initialProducts: [],
      initialPagination: { total: 0, page: 1, totalPages: 1 },
    };
  }
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) {
  const data = await getInitialShopData(searchParams || {});

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <ShopClient
          searchParams={searchParams || {}}
          initialProducts={data.initialProducts}
          initialPagination={data.initialPagination}
          initialCategories={data.categories}
          initialBrands={data.brands}
        />
      </main>

      <Footer />
    </div>
  );
}
