import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { computeProductSaleState } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const body = await req.json();

    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress, // object
      items, // array of { productId, variantId, quantity, size, color }
      paymentMethod, // "COD" | "CARD"
      couponCode,
    } = body;

    if (!customerName || !customerEmail || !customerPhone || !shippingAddress || !items || items.length === 0) {
      return NextResponse.json({ error: "Missing required checkout information" }, { status: 400 });
    }

    // Server-side validation of products & stock
    let subtotal = 0;
    const orderItemsData: any[] = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { variants: true },
      });

      if (!product || !product.isPublished) {
        return NextResponse.json({ error: `Product not found or unavailable` }, { status: 400 });
      }

      // Check variant stock if variant ID provided
      let variant = null;
      if (item.variantId) {
        variant = product.variants.find((v) => v.id === item.variantId);
        if (variant && variant.stock < item.quantity) {
          return NextResponse.json(
            { error: `Insufficient stock for ${product.name} (Size ${item.size}). Available: ${variant.stock}` },
            { status: 400 }
          );
        }
      }

      // Validate real-time price against current sale state (blocks expired sale exploits)
      const saleInfo = computeProductSaleState(product);
      const verifiedPrice = saleInfo.currentPrice;
      const itemTotal = verifiedPrice * item.quantity;
      subtotal += itemTotal;

      const imageList = JSON.parse(product.images || "[]");
      orderItemsData.push({
        productId: product.id,
        variantId: variant ? variant.id : null,
        productName: product.name,
        brandName: product.brandId ? (await prisma.brand.findUnique({ where: { id: product.brandId } }))?.name : "SOLE ARCHIVE",
        price: verifiedPrice,
        quantity: item.quantity,
        size: item.size || "Standard",
        color: item.color || "Standard",
        image: imageList[0] || "",
      });
    }

    // Shipping fee
    const shipping = subtotal >= 25000 ? 0 : 250;

    // Server-side Coupon calculation
    let discount = 0;
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.toUpperCase() },
      });
      if (coupon && coupon.isActive && subtotal >= coupon.minOrderAmount) {
        if (coupon.discountType === "PERCENTAGE") {
          let calc = (subtotal * coupon.discountAmount) / 100;
          if (coupon.maxDiscountAmount && calc > coupon.maxDiscountAmount) {
            calc = coupon.maxDiscountAmount;
          }
          discount = calc;
        } else {
          discount = Math.min(subtotal, coupon.discountAmount);
        }

        // Increment coupon usage
        await prisma.coupon.update({
          where: { id: coupon.id },
          data: { timesUsed: { increment: 1 } },
        });
      }
    }

    const total = Math.max(0, subtotal + shipping - discount);

    // Generate Order Number SA-2026-XXXXX
    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const orderNumber = `SA-2026-${randomSuffix}`;

    const statusHistory = [
      {
        status: "PENDING",
        date: new Date().toISOString(),
        note: "Order placed successfully by customer",
      },
    ];

    // Transaction to create Order & decrement stock
    const order = await prisma.$transaction(async (tx) => {
      // 1. Create order
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: session ? session.id : null,
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress: typeof shippingAddress === "string" ? shippingAddress : JSON.stringify(shippingAddress),
          subtotal,
          shipping,
          discount,
          total,
          paymentMethod: paymentMethod || "COD",
          paymentStatus: "PENDING",
          orderStatus: "PENDING",
          statusHistory: JSON.stringify(statusHistory),
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: true,
        },
      });

      // 2. Decrement stock
      for (const item of items) {
        if (item.variantId) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { decrement: item.quantity } },
          });
        }
      }

      return newOrder;
    });

    return NextResponse.json({ success: true, order });
  } catch (error: any) {
    console.error("Order creation error:", error);
    return NextResponse.json({ error: "Failed to place order: " + error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orders = await prisma.order.findMany({
      where: { userId: session.id },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    });

    return NextResponse.json({ orders });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
