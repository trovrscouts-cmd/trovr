import { auth } from "@/auth";
import { redirect } from "next/navigation";
import ScoutChatClient from "./ScoutChatClient";
import BackButton from "@/components/ui/BackButton";
import { requireActiveAccount } from "@/lib/checkAccountStatus";

export default async function ScoutAIAssistantPage() {
  const session = await requireActiveAccount();

  return <ScoutChatClient />;
}
