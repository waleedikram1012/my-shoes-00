import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { conversationId } = await req.json();
    if (!conversationId) {
      return NextResponse.json({ error: "Conversation ID is required" }, { status: 400 });
    }

    const conversation = await prisma.supportConversation.update({
      where: { id: conversationId },
      data: {
        status: "RESOLVED",
        unreadByAdmin: false,
      },
    });

    await prisma.supportMessage.create({
      data: {
        conversationId,
        senderType: "BOT",
        senderName: "System",
        text: "This support conversation has been marked as resolved by the agent. Thank you for contacting SOLE ARCHIVE.",
      },
    });

    return NextResponse.json({ success: true, conversation });
  } catch (error: any) {
    console.error("Resolve support error:", error);
    return NextResponse.json({ error: "Failed to resolve conversation" }, { status: 500 });
  }
}
