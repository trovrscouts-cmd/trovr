import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "You must be signed in to report a profile" }, { status: 401 });

  const { reportedId, reason, details } = await req.json();

  if (!reportedId || !reason) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (reportedId === session.user.id) {
    return NextResponse.json({ error: "You cannot report yourself" }, { status: 400 });
  }

  await prisma.report.create({
    data: {
      reporterId: session.user.id,
      reportedId,
      reason,
      details: details || null,
      status: "PENDING"
    }
  });

  return NextResponse.json({ success: true });
}
