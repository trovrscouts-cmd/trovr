import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { reportId, status } = await req.json();

  if (!reportId || !status) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  await prisma.report.update({
    where: { id: reportId },
    data: { status }
  });

  await prisma.adminLog.create({
    data: {
      adminId: session.user.id,
      action: `REPORT_${status}`,
      targetId: reportId
    }
  });

  return NextResponse.json({ success: true });
}
