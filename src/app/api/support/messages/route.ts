import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getOrSetGuestToken } from "@/lib/support";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await getSession();
    const guestToken = getOrSetGuestToken();

    const { searchParams } = new URL(req.url);
    const conversationId = searchParams.get("conversationId");
    const after = searchParams.get("after");

    if (!conversationId) {
      return NextResponse.json({ error: "Conversation ID is required" }, { status: 400 });
    }

    // Verify ownership: Customer can ONLY read their own conversation!
    const conversation = await prisma.supportConversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    const isOwner =
      (session && conversation.userId === session.id) ||
      (guestToken && conversation.guestToken === guestToken);

    if (!isOwner && (!session || session.role !== "ADMIN")) {
      return NextResponse.json({ error: "Access denied: Unauthorized conversation" }, { status: 403 });
    }

    const where: any = { conversationId };
    if (after) {
      where.createdAt = { gt: new Date(after) };
    }

    const messages = await prisma.supportMessage.findMany({
      where,
      orderBy: { createdAt: "asc" },
    });

    // Mark unreadByCustomer as false
    if (conversation.unreadByCustomer) {
      await prisma.supportConversation.update({
        where: { id: conversationId },
        data: { unreadByCustomer: false },
      });
    }

    return NextResponse.json({ messages, status: conversation.status });
  } catch (error: any) {
    console.error("Support messages GET error:", error);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const guestToken = getOrSetGuestToken();

    const body = await req.json();
    const { conversationId, text } = body;

    if (!conversationId || !text || !text.trim()) {
      return NextResponse.json({ error: "Conversation ID and message text are required" }, { status: 400 });
    }

    const conversation = await prisma.supportConversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    const isOwner =
      (session && conversation.userId === session.id) ||
      (guestToken && conversation.guestToken === guestToken);

    if (!isOwner && (!session || session.role !== "ADMIN")) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const senderName = session?.name || conversation.customerName || "Customer";

    const message = await prisma.supportMessage.create({
      data: {
        conversationId,
        senderType: "CUSTOMER",
        senderName,
        senderId: session?.id || null,
        text: text.trim(),
      },
    });

    await prisma.supportConversation.update({
      where: { id: conversationId },
      data: {
        lastMessage: text.trim(),
        lastMessageAt: new Date(),
        unreadByAdmin: true,
      },
    });

    return NextResponse.json({ success: true, message });
  } catch (error: any) {
    console.error("Support message POST error:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
