import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import BackButton from "@/components/ui/BackButton";
import WhatsAppSetupClient from "./WhatsAppSetupClient";

export default async function WhatsAppSettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      whatsappNumber: true,
      whatsappVerified: true,
      role: true
    }
  });

  if (user?.role !== "PLAYER") redirect("/settings");

  return (
    <div className="max-w-xl mx-auto py-8 px-4">
      <BackButton href="/settings" />
      <h1 className="text-2xl font-bold text-white mb-2">WhatsApp Stats Bot</h1>
      <p className="text-[#8B949E] mb-8">
        Log your match stats by sending a WhatsApp message — no app needed.
      </p>
      <WhatsAppSetupClient
        isConnected={user?.whatsappVerified || false}
        connectedNumber={user?.whatsappNumber || null}
      />
    </div>
  );
}