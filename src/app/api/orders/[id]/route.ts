import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Authentication required to view order details" }, { status: 401 });
    }

    const orderId = params.id;
    const where: any = {
      OR: [{ id: orderId }, { orderNumber: orderId }],
    };

    // Strict customer data isolation: Non-admin users can ONLY view their own orders
    if (session.role !== "ADMIN") {
      where.userId = session.id;
    }

    const order = await prisma.order.findFirst({
      where,
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch order detail" }, { status: 500 });
  }
}
