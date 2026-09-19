import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { updatePlayerIQScore } from "@/lib/iqScore";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(req: Request) {
  // Protect with cron secret
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const players = await prisma.user.findMany({
    where: { role: "PLAYER" },
    select: { id: true }
  });

  let updated = 0;
  for (const player of players) {
    try {
      await updatePlayerIQScore(player.id);
      updated++;
    } catch (e) {
      console.error(`Failed to update IQ for ${player.id}:`, e);
    }
  }

  return NextResponse.json({
    success: true,
    updated,
    total: players.length,
    updatedAt: new Date()
  });
}