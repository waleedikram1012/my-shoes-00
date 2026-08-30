import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getOrSetGuestToken } from "@/lib/support";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const guestToken = getOrSetGuestToken();

    const body = await req.json().catch(() => ({}));
    const { conversationId } = body;

    let conversation;

    if (conversationId) {
      conversation = await prisma.supportConversation.findUnique({
        where: { id: conversationId },
      });
    }

    if (!conversation) {
      const where: any = session
        ? { OR: [{ userId: session.id }, { guestToken }], status: { not: "RESOLVED" } }
        : { guestToken, status: { not: "RESOLVED" } };

      conversation = await prisma.supportConversation.findFirst({
        where,
        orderBy: { updatedAt: "desc" },
      });
    }

    if (!conversation) {
      // Create new conversation
      conversation = await prisma.supportConversation.create({
        data: {
          userId: session?.id || null,
          guestToken,
          customerName: session?.name || "Customer",
          customerEmail: session?.email || "customer@solearchive.com",
          status: "WAITING_AGENT",
          unreadByAdmin: true,
          lastMessage: "Requested live human agent",
        },
      });
    } else {
      await prisma.supportConversation.update({
        where: { id: conversation.id },
        data: {
          status: "WAITING_AGENT",
          unreadByAdmin: true,
          lastMessage: "Requested live human agent",
          lastMessageAt: new Date(),
        },
      });
    }

    // Add bot confirmation message
    const msg = await prisma.supportMessage.create({
      data: {
        conversationId: conversation.id,
        senderType: "BOT",
        senderName: "SoleArchive Support",
        text: "⚡ Live human agent requested! Our team has received your ticket and an authorized representative will join you momentarily.",
      },
    });

    return NextResponse.json({
      success: true,
      conversationId: conversation.id,
      message: msg,
    });
  } catch (error: any) {
    console.error("Support request agent error:", error);
    return NextResponse.json({ error: "Failed to request agent" }, { status: 500 });
  }
}
