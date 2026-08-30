import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { computeProductSaleState } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter") || "all"; // all, active, scheduled, expired, nosale

    const now = new Date();

    const products = await prisma.product.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        brand: { select: { name: true } },
        category: { select: { name: true } },
      },
    });

    const enriched = products.map((p) => {
      const saleInfo = computeProductSaleState(p);
      const isScheduled =
        p.isSale &&
        p.salePrice != null &&
        p.saleStart != null &&
        new Date(p.saleStart) > now;
      const isExpired =
        p.salePrice != null &&
        p.saleEnd != null &&
        new Date(p.saleEnd) <= now;

      let status = "NO_SALE";
      if (saleInfo.isSaleActive) {
        status = "ACTIVE";
      } else if (isScheduled) {
        status = "SCHEDULED";
      } else if (isExpired) {
        status = "EXPIRED";
      }

      return {
        ...p,
        saleStatus: status,
        discountPercentage: saleInfo.discountPercentage,
        effectivePrice: saleInfo.currentPrice,
      };
    });

    let filtered = enriched;
    if (filter === "active") filtered = enriched.filter((p) => p.saleStatus === "ACTIVE");
    if (filter === "scheduled") filtered = enriched.filter((p) => p.saleStatus === "SCHEDULED");
    if (filter === "expired") filtered = enriched.filter((p) => p.saleStatus === "EXPIRED");
    if (filter === "nosale") filtered = enriched.filter((p) => p.saleStatus === "NO_SALE");

    return NextResponse.json({ products: filtered });
  } catch (error: any) {
    console.error("Admin sales GET error:", error);
    return NextResponse.json({ error: "Failed to fetch sales" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { productId, salePrice, saleStart, saleEnd, isSale } = body;

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const basePrice = product.regularPrice || product.price;

    let parsedSalePrice = salePrice ? parseFloat(salePrice) : null;
    if (isSale && parsedSalePrice && parsedSalePrice >= basePrice) {
      return NextResponse.json(
        { error: "Sale price must be less than the regular price (" + basePrice + ")" },
        { status: 400 }
      );
    }

    const updated = await prisma.product.update({
      where: { id: productId },
      data: {
        isSale: isSale ?? false,
        salePrice: isSale ? parsedSalePrice : null,
        saleStart: isSale && saleStart ? new Date(saleStart) : null,
        saleEnd: isSale && saleEnd ? new Date(saleEnd) : null,
        price: isSale && parsedSalePrice ? parsedSalePrice : basePrice,
      },
    });

    return NextResponse.json({ success: true, product: updated });
  } catch (error: any) {
    console.error("Admin sales PATCH error:", error);
    return NextResponse.json({ error: "Failed to update sale" }, { status: 500 });
  }
}
