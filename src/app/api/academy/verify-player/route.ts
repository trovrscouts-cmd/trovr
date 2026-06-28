import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  
  const { playerId, verify } = await req.json();
  
  await prisma.profile.update({
    where: { userId: playerId },
    data: { academyVerified: verify }
  });
  
  // Notify player
  await prisma.notification.create({
    data: {
      userId: playerId,
      type: "ACADEMY_VERIFIED",
      title: verify ? "Academy verified! 🏫" : "Academy verification removed",
      content: verify ? "Your academy has verified your enrollment. A badge now appears on your profile!" : "Your academy has removed your verification.",
      link: `/player/${playerId}`,
    }
  });
  
  return NextResponse.json({ success: true });
}
