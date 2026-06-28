import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "You must be logged in to send messages" }, { status: 401 });
    }

    const body = await req.json();
    const { receiverId, content } = body;

    if (!receiverId || !content?.trim()) {
      return NextResponse.json({ error: "Missing receiver or message content" }, { status: 400 });
    }

    const senderId = session.user.id;

    if (senderId === receiverId) {
      return NextResponse.json({ error: "You cannot message yourself" }, { status: 400 });
    }

    // Check receiver exists
    const receiver = await prisma.user.findUnique({ where: { id: receiverId } });
    if (!receiver) {
      return NextResponse.json({ error: "Recipient not found" }, { status: 404 });
    }

    // Find existing conversation between these two users
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        AND: [
          { participants: { some: { userId: senderId } } },
          { participants: { some: { userId: receiverId } } },
        ],
      },
      include: { participants: true },
    });

    let conversationId: string;

    if (existingConversation && existingConversation.participants.length === 2) {
      conversationId = existingConversation.id;
    } else {
      const newConversation = await prisma.conversation.create({
        data: {
          participants: {
            create: [
              { userId: senderId },
              { userId: receiverId },
            ],
          },
        },
      });
      conversationId = newConversation.id;
    }

    const message = await prisma.message.create({
      data: {
        conversationId,
        senderId,
        receiverId,
        content: content.trim(),
        status: "SENT",
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: receiverId,
        type: "NEW_MESSAGE",
        title: "New message",
        content: `${session.user.name || "Someone"} sent you a message`,
        link: `/dashboard/${receiver.role?.toLowerCase()}/inbox`,
      },
    });

    // Update conversation updatedAt
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({ success: true, messageId: message.id });
  } catch (error) {
    console.error("Send message error:", error);
    return NextResponse.json({ error: "Failed to send message. Please try again." }, { status: 500 });
  }
}
