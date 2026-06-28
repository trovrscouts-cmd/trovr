import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email || session.user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { reportId, action, reportedUserId } = await req.json();

  const statusMap: Record<string, string> = {
    dismiss: "DISMISSED",
    warn: "REVIEWED",
    ban: "ACTION_TAKEN"
  };

  await prisma.report.update({
    where: { id: reportId },
    data: { status: statusMap[action] || "REVIEWED" }
  });

  if (action === "ban" && reportedUserId) {
    await prisma.user.update({
      where: { id: reportedUserId },
      data: { deletedAt: new Date() }
    });
  }

  if (session?.user?.id) {
    await prisma.adminLog.create({
      data: {
        adminId: session.user.id,
        action: `REPORT_${action.toUpperCase()}`,
        targetId: reportedUserId || reportId,
        details: `Report ${reportId} resolved with action: ${action}`,
      }
    });
  }

  return NextResponse.json({ success: true });
}