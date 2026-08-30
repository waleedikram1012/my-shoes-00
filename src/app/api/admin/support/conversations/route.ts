import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized: Admins only" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status"); // WAITING_AGENT, ACTIVE, RESOLVED, or ALL

    const where: any = {};
    if (status && status !== "ALL") {
      where.status = status;
    }

    const conversations = await prisma.supportConversation.findMany({
      where,
      orderBy: [
        { unreadByAdmin: "desc" },
        { lastMessageAt: "desc" },
      ],
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    const unreadCount = await prisma.supportConversation.count({
      where: { unreadByAdmin: true },
    });

    const waitingAgentCount = await prisma.supportConversation.count({
      where: { status: "WAITING_AGENT" },
    });

    return NextResponse.json({
      conversations,
      unreadCount,
      waitingAgentCount,
    });
  } catch (error: any) {
    console.error("Admin support conversations GET error:", error);
    return NextResponse.json({ error: "Failed to fetch conversations" }, { status: 500 });
  }
}
