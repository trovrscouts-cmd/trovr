import { auth } from "@/auth";
import { redirect } from "next/navigation";
import ScoutChatClient from "./ScoutChatClient";
import BackButton from "@/components/ui/BackButton";
import { requireActiveAccount } from "@/lib/checkAccountStatus";
import { getUserSubscription, FREE_LIMITS } from "@/lib/subscription";

export default async function ScoutAIAssistantPage() {
  const { session, userId } = await requireActiveAccount();

  const sub = await getUserSubscription(userId);

  return (
    <ScoutChatClient
      isPro={sub.isPro}
      dailyMessageLimit={FREE_LIMITS.scout.maxAiMessagesPerDay}
    />
  );
}