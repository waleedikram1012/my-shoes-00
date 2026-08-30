import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ unreadCount: 0, waitingAgentCount: 0 });
    }

    const unreadCount = await prisma.supportConversation.count({
      where: { unreadByAdmin: true },
    });

    const waitingAgentCount = await prisma.supportConversation.count({
      where: { status: "WAITING_AGENT" },
    });

    return NextResponse.json({ unreadCount, waitingAgentCount });
  } catch (error: any) {
    return NextResponse.json({ unreadCount: 0, waitingAgentCount: 0 });
  }
}
