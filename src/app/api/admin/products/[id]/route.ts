import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { slugify, cleanImageUrls } from "@/lib/utils";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        brand: true,
        category: true,
        variants: true,
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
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
      images,
      material,
      tags,
      isPublished,
      isFeatured,
      isNewArrival,
      isSale,
      variants,
    } = body;

    const basePrice = regularPrice !== undefined ? parseFloat(regularPrice) : (price ? parseFloat(price) : undefined);
    const parsedSalePrice = salePrice !== undefined ? (salePrice ? parseFloat(salePrice) : null) : undefined;

    const imageArray = images !== undefined ? JSON.stringify(cleanImageUrls(images)) : undefined;
    const tagArray = typeof tags === "string" ? tags : JSON.stringify(tags || []);

    // Delete existing variants and re-create updated set
    if (variants && Array.isArray(variants)) {
      await prisma.productVariant.deleteMany({
        where: { productId: params.id },
      });
    }

    const updatedProduct = await prisma.product.update({
      where: { id: params.id },
      data: {
        name,
        slug: name ? slugify(name) : undefined,
        sku,
        brandId,
        categoryId,
        gender,
        description,
        price: parsedSalePrice && isSale ? parsedSalePrice : basePrice,
        regularPrice: basePrice,
        salePrice: parsedSalePrice,
        saleStart: saleStart !== undefined ? (saleStart ? new Date(saleStart) : null) : undefined,
        saleEnd: saleEnd !== undefined ? (saleEnd ? new Date(saleEnd) : null) : undefined,
        originalPrice: originalPrice ? parseFloat(originalPrice) : null,
        discount: discount !== undefined ? parseFloat(discount) : undefined,
        images: imageArray,
        material,
        tags: tagArray,
        isPublished,
        isFeatured,
        isNewArrival,
        isSale,
        variants: variants
          ? {
              create: variants.map((v: any) => ({
                color: v.color || "Standard",
                colorCode: v.colorCode || "#000000",
                size: v.size || "M",
                stock: parseInt(v.stock || "0"),
                sku: v.sku || `${sku}-${v.size}-${v.color}`,
                image: v.image || null,
              })),
            }
          : undefined,
      },
      include: {
        brand: true,
        category: true,
        variants: true,
      },
    });

    return NextResponse.json({ success: true, product: updatedProduct });
  } catch (error: any) {
    console.error("Admin PUT product error:", error);
    return NextResponse.json({ error: "Failed to update product: " + error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.product.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true, message: "Product deleted successfully" });
  } catch (error: any) {
    console.error("Admin DELETE product error:", error);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
