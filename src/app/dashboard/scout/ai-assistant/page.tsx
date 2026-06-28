import { auth } from "@/auth";
import { redirect } from "next/navigation";
import ScoutChatClient from "./ScoutChatClient";
import BackButton from "@/components/ui/BackButton";

export default async function ScoutAIAssistantPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  return <ScoutChatClient />;
}
