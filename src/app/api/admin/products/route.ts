import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { slugify, cleanImageUrls } from "@/lib/utils";

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId") || "";

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { sku: { contains: search } },
      ];
    }
    if (categoryId) {
      where.categoryId = categoryId;
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        brand: true,
        category: true,
        variants: true,
      },
    });

    return NextResponse.json({ products });
  } catch (error: any) {
    console.error("Admin GET products error:", error);
    return NextResponse.json({ error: "Failed to fetch admin products" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      name,
      sku,
      brandId,
      categoryId,
      gender,
      description,
      price,
      regularPrice,
      salePrice,
      saleStart,
      saleEnd,
      originalPrice,
      discount,
      images, // stringified JSON array or array
      material,
      tags,
      isPublished,
      isFeatured,
      isNewArrival,
      isSale,
      variants, // array of { color, colorCode, size, stock, sku, image }
    } = body;

    const basePrice = parseFloat(regularPrice || price || "0");
    const parsedSalePrice = salePrice ? parseFloat(salePrice) : null;

    if (!name || !sku || !brandId || !categoryId || !basePrice) {
      return NextResponse.json({ error: "Required fields missing (Name, SKU, Brand, Category, Price)" }, { status: 400 });
    }

    const slug = slugify(name);

    // Check SKU or slug conflicts
    const existingSku = await prisma.product.findUnique({ where: { sku } });
    if (existingSku) {
      return NextResponse.json({ error: "Product with this SKU already exists" }, { status: 400 });
    }

    const imageArray = JSON.stringify(cleanImageUrls(images));
    const tagArray = typeof tags === "string" ? tags : JSON.stringify(tags || []);

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        sku,
        brandId,
        categoryId,
        gender: gender || "UNISEX",
        description: description || "",
        price: parsedSalePrice && isSale ? parsedSalePrice : basePrice,
        regularPrice: basePrice,
        salePrice: parsedSalePrice,
        saleStart: saleStart ? new Date(saleStart) : null,
        saleEnd: saleEnd ? new Date(saleEnd) : null,
        originalPrice: originalPrice ? parseFloat(originalPrice) : basePrice,
        discount: discount ? parseFloat(discount) : 0,
        images: imageArray,
        material: material || "",
        tags: tagArray,
        isPublished: isPublished ?? true,
        isFeatured: isFeatured ?? false,
        isNewArrival: isNewArrival ?? true,
        isSale: isSale ?? false,
        variants: {
          create: (variants || []).map((v: any) => ({
            color: v.color || "Standard",
            colorCode: v.colorCode || "#000000",
            size: v.size || "M",
            stock: parseInt(v.stock || "0"),
            sku: v.sku || `${sku}-${v.size}-${v.color}`,
            image: v.image || null,
          })),
        },
      },
      include: {
        brand: true,
        category: true,
        variants: true,
      },
    });

    return NextResponse.json({ success: true, product });
  } catch (error: any) {
    console.error("Admin POST product error:", error);
    return NextResponse.json({ error: "Failed to create product: " + error.message }, { status: 500 });
  }
}
