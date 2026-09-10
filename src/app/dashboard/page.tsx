import { auth } from "@/auth";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";

export default async function DashboardRedirect() {
  const session = await auth();
  
  if (!session?.user?.id) {
    redirect("/auth/signin");
  }

  const role = (session.user as any)?.role?.toLowerCase();

  if (!role) {
    redirect("/auth/setup");
  }

  redirect(`/dashboard/${role}`);
}
