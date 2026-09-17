import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import InboxClient from "@/components/dashboard/InboxClient";
import { requireActiveAccount } from "@/lib/checkAccountStatus";
import { getUserSubscription } from "@/lib/subscription";

export default async function CoachInboxPage({ searchParams }: { searchParams: Promise<{ startWith?: string }> }) {
  const { session, userId } = await requireActiveAccount();
  const sub = await getUserSubscription(userId);
  
  const resolvedSearchParams = await searchParams;
  const startWith = resolvedSearchParams?.startWith;

  let initialConversationId: string | undefined;
  if (startWith) {
    let convo = await prisma.conversation.findFirst({
      where: {
        AND: [
          { participants: { some: { userId } } },
          { participants: { some: { userId: startWith } } },
        ]
      }
    });

    if (!convo) {
      convo = await prisma.conversation.create({
        data: {
          participants: {
            create: [{ userId }, { userId: startWith }]
          }
        }
      });
    }
    initialConversationId = convo.id;
  }

  const conversations = await prisma.conversationParticipant.findMany({
    where: { userId },
    include: {
      conversation: {
        include: {
          messages: { orderBy: { createdAt: "desc" }, take: 1 },
          participants: {
            where: { userId: { not: userId } },
            include: { user: { include: { profile: true } } },
          },
        },
      },
    },
    orderBy: { conversation: { updatedAt: "desc" } },
  });

  return (
    <InboxClient
      conversations={conversations}
      currentUserId={userId}
      currentUserName={session.user?.name || ""}
      currentUserImage={session.user?.image || undefined}
      initialConversationId={initialConversationId}
      canInitiate={sub.isPro}
    />
  );
}