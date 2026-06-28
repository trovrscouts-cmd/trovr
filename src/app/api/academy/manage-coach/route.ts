import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { invitationId, action } = await req.json();

  const invitation = await (prisma as any).academyCoach.findUnique({ where: { id: invitationId } });
  if (!invitation || invitation.academyId !== session.user.id) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }

  if (action === "decline") {
    await (prisma as any).academyCoach.delete({ where: { id: invitationId } });
  }

  return NextResponse.json({ success: true });
}
