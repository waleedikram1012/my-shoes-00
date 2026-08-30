import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getOrSetGuestToken } from "@/lib/support";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    const guestToken = getOrSetGuestToken();

    const where: any = session
      ? { OR: [{ userId: session.id }, { guestToken }] }
      : { guestToken };

    const conversation = await prisma.supportConversation.findFirst({
      where,
      orderBy: { updatedAt: "desc" },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
          take: 50,
        },
      },
    });

    return NextResponse.json({ conversation });
  } catch (error: any) {
    console.error("Support conversation GET error:", error);
    return NextResponse.json({ error: "Failed to get conversation" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const guestToken = getOrSetGuestToken();
    const body = await req.json().catch(() => ({}));

    const customerName = session?.name || body.name || "Customer";
    const customerEmail = session?.email || body.email || "guest@solearchive.com";

    // Find existing non-resolved conversation
    const where: any = session
      ? { OR: [{ userId: session.id }, { guestToken }], status: { not: "RESOLVED" } }
      : { guestToken, status: { not: "RESOLVED" } };

    let conversation = await prisma.supportConversation.findFirst({
      where,
      orderBy: { updatedAt: "desc" },
    });

    if (!conversation) {
      conversation = await prisma.supportConversation.create({
        data: {
          userId: session?.id || null,
          guestToken,
          customerName,
          customerEmail,
          status: "WAITING_AGENT",
          unreadByAdmin: true,
          unreadByCustomer: false,
          lastMessage: body.initialMessage || "Customer requested live support agent",
          messages: {
            create: [
              {
                senderType: "BOT",
                senderName: "Support Bot",
                text: "👋 Welcome to SOLE ARCHIVE Live Agent Support. A representative will join this conversation shortly.",
              },
              ...(body.initialMessage
                ? [
                    {
                      senderType: "CUSTOMER",
                      senderName: customerName,
                      senderId: session?.id || null,
                      text: body.initialMessage,
                    },
                  ]
                : []),
            ],
          },
        },
      });
    }

    return NextResponse.json({ success: true, conversation });
  } catch (error: any) {
    console.error("Support conversation POST error:", error);
    return NextResponse.json({ error: "Failed to start conversation" }, { status: 500 });
  }
}
