import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { profileId, action } = await req.json();

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    include: { user: true }
  });

  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  if (action === "approve") {
    await prisma.profile.update({
      where: { id: profileId },
      data: {
        highestLevelVerified: true,
        highestLevelVerifiedAt: new Date(),
      }
    });

    await prisma.notification.create({
      data: {
        userId: profile.userId,
        type: "LEVEL_VERIFIED",
        title: `Your ${profile.highestMatchLevel} level is verified! 🏏`,
        content: `Trovr has verified your ${profile.highestMatchLevel?.toLowerCase()} level cricket experience. A badge now appears on your profile.`,
        link: `/player/${profile.userId}`,
      }
    });
  } else {
    await prisma.profile.update({
      where: { id: profileId },
      data: {
        highestLevelProofUrl: null,
        highestLevelVerified: false,
      }
    });

    await prisma.notification.create({
      data: {
        userId: profile.userId,
        type: "LEVEL_REJECTED",
        title: "Level verification unsuccessful",
        content: `We could not verify your ${profile.highestMatchLevel?.toLowerCase()} level claim. Please upload a clearer or different document.`,
        link: `/dashboard/player/profile`,
      }
    });
  }

  return NextResponse.json({ success: true });
}