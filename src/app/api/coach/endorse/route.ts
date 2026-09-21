import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getUserSubscription } from "@/lib/subscription";
import { updatePlayerIQScore } from "@/lib/iqScore";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Only Pro coaches can write endorsements
  const sub = await getUserSubscription(session.user.id);
  if (!sub.isPro) {
    return NextResponse.json({
      error: "Coach endorsements are a Pro Coach feature.",
      upgradeRequired: true,
    }, { status: 403 });
  }

  const { playerId, content } = await req.json();

  if (!content || content.trim().length === 0) {
    return NextResponse.json({ error: "Endorsement content is required" }, { status: 400 });
  }

  if (content.length > 150) {
    return NextResponse.json({ error: "Endorsement must be 150 characters or less" }, { status: 400 });
  }

  // Verify this coach trains this player
  const coachProfile = await prisma.coachProfile.findUnique({
    where: { userId: session.user.id }
  });

  if (!coachProfile) {
    return NextResponse.json({ error: "Coach profile not found" }, { status: 404 });
  }

  const isStudent = await prisma.coachStudent.findFirst({
    where: { coachId: coachProfile.id, playerId, status: "ACCEPTED" }
  });

  if (!isStudent) {
    return NextResponse.json({
      error: "You can only endorse your accepted students"
    }, { status: 403 });
  }

  // Upsert endorsement (one per coach-player pair)
  const endorsement = await prisma.coachEndorsement.upsert({
    where: { coachId_playerId: { coachId: session.user.id, playerId } },
    update: { content: content.trim() },
    create: {
      coachId: session.user.id,
      playerId,
      content: content.trim(),
    }
  });

  // Recalculate player IQ since endorsement affects it
  await updatePlayerIQScore(playerId);

  // Notify player
  const coach = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true }
  });

  await prisma.notification.create({
    data: {
      userId: playerId,
      type: "ENDORSEMENT",
      title: "New coach endorsement! 🏏",
      content: `${coach?.name || "Your coach"} has written a public endorsement for your profile.`,
      link: `/player/${playerId}`,
    }
  });

  return NextResponse.json({ success: true, endorsement });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { playerId } = await req.json();

  await prisma.coachEndorsement.deleteMany({
    where: { coachId: session.user.id, playerId }
  });

  return NextResponse.json({ success: true });
}