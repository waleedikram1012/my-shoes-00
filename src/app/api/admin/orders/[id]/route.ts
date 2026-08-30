import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { orderStatus, note } = await req.json();

    const existingOrder = await prisma.order.findUnique({
      where: { id: params.id },
    });

    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    let history: any[] = [];
    try {
      history = JSON.parse(existingOrder.statusHistory || "[]");
    } catch (e) {
      history = [];
    }

    history.push({
      status: orderStatus,
      date: new Date().toISOString(),
      note: note || `Order status updated to ${orderStatus}`,
    });

    // Update payment status automatically if status is DELIVERED
    let paymentStatus = existingOrder.paymentStatus;
    if (orderStatus === "DELIVERED") {
      paymentStatus = "PAID";
    }

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: {
        orderStatus,
        paymentStatus,
        statusHistory: JSON.stringify(history),
      },
      include: { items: true },
    });

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (error: any) {
    console.error("Admin order status update error:", error);
    return NextResponse.json({ error: "Failed to update order status" }, { status: 500 });
  }
}
