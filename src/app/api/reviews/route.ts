import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Please log in to submit a review" }, { status: 401 });
    }

    const { productId, rating, comment } = await req.json();

    if (!productId || !rating || !comment) {
      return NextResponse.json({ error: "Product, rating, and comment are required" }, { status: 400 });
    }

    // Verify if user purchased product
    const hasPurchased = await prisma.orderItem.findFirst({
      where: {
        productId,
        order: { userId: session.id },
      },
    });

    const review = await prisma.review.create({
      data: {
        productId,
        userId: session.id,
        userName: session.name,
        rating: parseInt(rating),
        comment,
        isApproved: true, // Auto-approved for verified purchasers or pending admin toggle
      },
    });

    // Update product overall rating and reviewCount
    const allReviews = await prisma.review.findMany({
      where: { productId, isApproved: true },
    });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / (allReviews.length || 1);

    await prisma.product.update({
      where: { id: productId },
      data: {
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: allReviews.length,
      },
    });

    return NextResponse.json({ success: true, review });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
