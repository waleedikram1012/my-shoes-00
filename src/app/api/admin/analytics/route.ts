import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const totalProducts = await prisma.product.count();
    const totalCustomers = await prisma.user.count({ where: { role: "CUSTOMER" } });
    const totalOrders = await prisma.order.count();

    const revenueResult = await prisma.order.aggregate({
      _sum: { total: true },
      where: { orderStatus: { not: "CANCELLED" } },
    });
    const totalRevenue = revenueResult._sum.total || 0;

    const pendingOrders = await prisma.order.count({ where: { orderStatus: "PENDING" } });

    // Low stock products (variant stock <= 3)
    const lowStockVariants = await prisma.productVariant.findMany({
      where: { stock: { lte: 3 } },
      include: { product: true },
      take: 10,
    });

    const recentOrders = await prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      stats: {
        totalProducts,
        totalCustomers,
        totalOrders,
        totalRevenue,
        pendingOrders,
        lowStockCount: lowStockVariants.length,
      },
      lowStockVariants,
      recentOrders,
    });
  } catch (error: any) {
    console.error("Admin analytics error:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
