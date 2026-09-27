import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      name,
      phone,
      gender,
      city,
      state,
      yearsOfExperience,
      organization,
      jobTitle,
      idProofUrl
    } = await req.json();

    if (!name || !phone || !organization || !jobTitle || !idProofUrl) {
      return NextResponse.json(
        { error: "All required fields are missing" },
        { status: 400 }
      );
    }

    // Update user with professional details and set status to PENDING_APPROVAL
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name,
        phone: phone || null,
        gender: gender || null,
        organization,
        jobTitle,
        idProofUrl,
        accountStatus: "PENDING_APPROVAL",
      }
    });

    // Update profile with city, state, yearsOfExperience
    await prisma.profile.upsert({
      where: { userId: session.user.id },
      update: {
        organization,
        idProof: idProofUrl,
        city: city || null,
        state: state || null,
        yearsOfExp: yearsOfExperience
          ? parseInt(yearsOfExperience)
          : null,
      },
      create: {
        userId: session.user.id,
        organization,
        idProof: idProofUrl,
        city: city || null,
        state: state || null,
        yearsOfExp: yearsOfExperience
          ? parseInt(yearsOfExperience)
          : null,
      }
    });

    // Also update coachProfile if coach
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    });

    if (user?.role === "COACH") {
      await prisma.coachProfile.upsert({
        where: { userId: session.user.id },
        update: { idProof: idProofUrl },
        create: { userId: session.user.id, idProof: idProofUrl }
      });
    }

    // Notify admin
    const adminUser = await prisma.user.findFirst({
      where: { email: process.env.ADMIN_EMAIL }
    });

    if (adminUser) {
      await prisma.notification.create({
        data: {
          userId: adminUser.id,
          type: "APPROVAL_REQUEST",
          title: `New ${user?.role?.toLowerCase()} application`,
          content: `${name} from ${organization} has applied as a ${user?.role?.toLowerCase()} and is awaiting your approval.`,
          link: "/admin/approvals",
        }
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Save professional details error:", error);
    return NextResponse.json(
      { error: "Failed to save details: " + error.message },
      { status: 500 }
    );
  }
}