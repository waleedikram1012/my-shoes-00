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
    const conversationId = searchParams.get("conversationId");

    if (!conversationId) {
      return NextResponse.json({ error: "Conversation ID is required" }, { status: 400 });
    }

    const conversation = await prisma.supportConversation.findUnique({
      where: { id: conversationId },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    // Mark as read by admin
    if (conversation.unreadByAdmin) {
      await prisma.supportConversation.update({
        where: { id: conversationId },
        data: { unreadByAdmin: false },
      });
    }

    return NextResponse.json({
      conversation,
      messages: conversation.messages,
    });
  } catch (error: any) {
    console.error("Admin support messages GET error:", error);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized: Admins only" }, { status: 401 });
    }

    const body = await req.json();
    const { conversationId, text } = body;

    if (!conversationId || !text || !text.trim()) {
      return NextResponse.json({ error: "Conversation ID and reply text are required" }, { status: 400 });
    }

    const conversation = await prisma.supportConversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    const message = await prisma.supportMessage.create({
      data: {
        conversationId,
        senderType: "AGENT",
        senderName: session.name ? `${session.name} (Support Agent)` : "Support Agent",
        senderId: session.id,
        text: text.trim(),
      },
    });

    await prisma.supportConversation.update({
      where: { id: conversationId },
      data: {
        status: "ACTIVE", // When agent replies, conversation becomes ACTIVE
        lastMessage: text.trim(),
        lastMessageAt: new Date(),
        unreadByAdmin: false,
        unreadByCustomer: true,
      },
    });

    return NextResponse.json({ success: true, message });
  } catch (error: any) {
    console.error("Admin support message POST error:", error);
    return NextResponse.json({ error: "Failed to post agent message" }, { status: 500 });
  }
}
