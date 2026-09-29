import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { updatePlayerIQScore, updateCoachRating, updateAcademyRanking } from "@/lib/iqScore";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [players, coaches, academies] = await Promise.all([
    prisma.user.findMany({ where: { role: "PLAYER" }, select: { id: true } }),
    prisma.user.findMany({ where: { role: "COACH" }, select: { id: true } }),
    prisma.user.findMany({ where: { role: "ACADEMY" }, select: { id: true } }),
  ]);

  let updatedPlayers = 0;
  let updatedCoaches = 0;
  let updatedAcademies = 0;

  for (const player of players) {
    try { await updatePlayerIQScore(player.id); updatedPlayers++; }
    catch (e) { console.error(`Player IQ failed ${player.id}:`, e); }
  }

  for (const coach of coaches) {
    try { await updateCoachRating(coach.id); updatedCoaches++; }
    catch (e) { console.error(`Coach rating failed ${coach.id}:`, e); }
  }

  for (const academy of academies) {
    try { await updateAcademyRanking(academy.id); updatedAcademies++; }
    catch (e) { console.error(`Academy ranking failed ${academy.id}:`, e); }
  }

  return NextResponse.json({
    success: true,
    updatedPlayers,
    updatedCoaches,
    updatedAcademies,
    updatedAt: new Date(),
  });
}