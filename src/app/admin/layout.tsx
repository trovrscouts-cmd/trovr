import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  
  const adminEmail = process.env.ADMIN_EMAIL;
  
  if (!adminEmail) {
    console.error("ADMIN_EMAIL environment variable is not set");
    redirect("/");
  }

  if (!session?.user?.email) {
    redirect("/auth/signin?callbackUrl=/admin");
  }

  if (session.user.email !== adminEmail) {
    console.error(`Admin access denied for ${session.user.email}. Expected ${adminEmail}`);
    redirect("/");
  }

  const navItems = [
    { href: "/admin", label: "📊 Overview" },    
    { href: "/admin/approvals", label: "⏳ Approvals" },
    { href: "/admin/users", label: "👥 All Users" },
    { href: "/admin/players", label: "🏏 Players" },
    { href: "/admin/scouts", label: "🔍 Scouts" },
    { href: "/admin/academies", label: "🏫 Academies" },
    { href: "/admin/coaches", label: "🎯 Coaches" },
    { href: "/admin/trials", label: "📋 Trials" },
    { href: "/admin/verification", label: "✅ Verifications" },
    { href: "/admin/payments", label: "💳 Payments" },
    { href: "/admin/posts", label: "📝 Community Posts" },
    { href: "/admin/reports", label: "🚩 Reports" },
  ];

  return (
    <div className="flex min-h-screen bg-[#0A0A0A]">
      <aside className="w-64 bg-[#111111] border-r border-white/10 flex flex-col p-4 gap-1 fixed h-full overflow-y-auto">
        <div className="px-3 py-4 mb-4 border-b border-white/10">
          <p className="text-white font-bold text-lg">Trovr Admin</p>
          <p className="text-white/40 text-xs mt-1">{session.user.email}</p>
        </div>
        {navItems.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className="px-3 py-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5 text-sm transition-colors"
          >
            {item.label}
          </Link>
        ))}
        <div className="mt-auto pt-4 border-t border-white/10">
          <Link href="/dashboard" className="px-3 py-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 text-sm transition-colors block">
            ← Back to Dashboard
          </Link>
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto ml-64">{children}</main>
    </div>
  );
}
