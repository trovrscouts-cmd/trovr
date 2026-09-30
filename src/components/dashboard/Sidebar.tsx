"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  User,
  Video,
  BarChart2,
  Trophy,
  Inbox,
  Users,
  Settings,
  LogOut,
  Brain,
  Search,
  Bookmark,
  Calendar,
  UserPlus,
  Building,
} from "lucide-react";
import { useSession, signOut } from "next-auth/react";

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  // Get role from session, default to "player" if not found
  const role = (session?.user as any)?.role?.toLowerCase() || "player";
  const basePath = `/dashboard/${role}`;

  const navItemsByRole: Record<
    string,
    { name: string; href: string; icon: React.ReactNode }[]
  > = {
    player: [
      { name: "Home", href: basePath, icon: <Home className="w-5 h-5" /> },
      {
        name: "My Profile",
        href: `${basePath}/profile`,
        icon: <User className="w-5 h-5" />,
      },
      {
        name: "Clips",
        href: `${basePath}/clips`,
        icon: <Video className="w-5 h-5" />,
      },
      {
        name: "Stats",
        href: `${basePath}/stats`,
        icon: <BarChart2 className="w-5 h-5" />,
      },
      {
        name: "AI Reports",
        href: `${basePath}/reports`,
        icon: <Brain className="w-5 h-5" />,
      },
      {
        name: "Achievements",
        href: `${basePath}/achievements`,
        icon: <Trophy className="w-5 h-5" />,
      },
      {
        name: "Find Trials",
        href: `${basePath}/trials`,
        icon: <Calendar className="w-5 h-5" />,
      },
      {
        name: "Connect",
        href: `${basePath}/inbox`,
        icon: <Inbox className="w-5 h-5" />,
      },
      {
        name: "The Dugout",
        href: "/community",
        icon: <Users className="w-5 h-5" />,
      },
      {
        name: "Leaderboard",
        href: "/leaderboard",
        icon: <Trophy className="w-5 h-5" />,
      },
      {
        name: "Academies",
        href: "/academy-showcase",
        icon: <Building className="w-5 h-5" />,
      },
      {
        name: "Settings",
        href: "/settings",
        icon: <Settings className="w-5 h-5" />,
      },
    ],

    coach: [
      { name: "Home", href: basePath, icon: <Home className="w-5 h-5" /> },
      {
        name: "My Students",
        href: basePath,
        icon: <Users className="w-5 h-5" />,
      },
      {
        name: "Coach Profile",
        href: `${basePath}/profile`,
        icon: <User className="w-5 h-5" />,
      },
      {
        name: "Connect",
        href: `${basePath}/inbox`,
        icon: <Inbox className="w-5 h-5" />,
      },
      {
        name: "The Dugout",
        href: "/community",
        icon: <Users className="w-5 h-5" />,
      },
      {
        name: "Leaderboard",
        href: "/leaderboard",
        icon: <Trophy className="w-5 h-5" />,
      },
      {
        name: "Academies",
        href: "/academy-showcase",
        icon: <Building className="w-5 h-5" />,
      },
      {
        name: "Settings",
        href: "/settings",
        icon: <Settings className="w-5 h-5" />,
      },
    ],

    scout: [
      { name: "Home", href: basePath, icon: <Home className="w-5 h-5" /> },
      {
        name: "Discover Players",
        href: `${basePath}/discover`,
        icon: <Search className="w-5 h-5" />,
      },
      {
        name: "My Shortlist",
        href: `${basePath}/shortlist`,
        icon: <Bookmark className="w-5 h-5" />,
      },
      {
        name: "Post Trials",
        href: `${basePath}/trials`,
        icon: <Calendar className="w-5 h-5" />,
      },
      {
        name: "AI Assistant",
        href: `${basePath}/ai-assistant`,
        icon: <Brain className="w-5 h-5" />,
      },
      {
        name: "Connect",
        href: `${basePath}/inbox`,
        icon: <Inbox className="w-5 h-5" />,
      },
      {
        name: "The Dugout",
        href: "/community",
        icon: <Users className="w-5 h-5" />,
      },
      {
        name: "Scout Profile",
        href: `${basePath}/profile`,
        icon: <User className="w-5 h-5" />,
      },
      {
        name: "Leaderboard",
        href: "/leaderboard",
        icon: <Trophy className="w-5 h-5" />,
      },
      {
        name: "Academies",
        href: "/academy-showcase",
        icon: <Building className="w-5 h-5" />,
      },
      {
        name: "Settings",
        href: "/settings",
        icon: <Settings className="w-5 h-5" />,
      },
    ],

    academy: [
      { name: "Home", href: basePath, icon: <Home className="w-5 h-5" /> },
      {
        name: "Academy Profile",
        href: `${basePath}/profile`,
        icon: <Building className="w-5 h-5" />,
      },
      {
        name: "Roster",
        href: `${basePath}/roster`,
        icon: <Users className="w-5 h-5" />,
      },
      {
        name: "Coaching Staff",
        href: `${basePath}/roster`,
        icon: <UserPlus className="w-5 h-5" />,
      },
      {
        name: "Post Trials",
        href: `${basePath}/trials`,
        icon: <Calendar className="w-5 h-5" />,
      },
      {
        name: "Connect",
        href: `${basePath}/inbox`,
        icon: <Inbox className="w-5 h-5" />,
      },
      {
        name: "The Dugout",
        href: "/community",
        icon: <Users className="w-5 h-5" />,
      },
      {
        name: "Leaderboard",
        href: "/leaderboard",
        icon: <Trophy className="w-5 h-5" />,
      },
      {
        name: "Academies",
        href: "/academy-showcase",
        icon: <Building className="w-5 h-5" />,
      },
      {
        name: "Settings",
        href: "/settings",
        icon: <Settings className="w-5 h-5" />,
      },
    ],
  };

  const navItems =
    navItemsByRole[role] || navItemsByRole["player"];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-popover">
        <div className="p-6">
          <Link
            href="/"
            className="font-heading text-2xl font-bold tracking-tight text-white"
          >
            Trovr<span className="text-accent">.</span>
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== basePath && pathname.startsWith(item.href));

            return (
              <Link
                key={item.name}
                href={item.href}
                prefetch={false}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors ${
                  isActive
                    ? "bg-primary/20 border-l-[3px] border-accent text-white font-semibold"
                    : "text-muted-foreground hover:bg-accent/10 hover:text-white"
                }`}
              >
                {item.icon}
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border mt-auto">
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="flex items-center gap-3 px-3 py-3 w-full text-left text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 border-t border-border bg-card/80 backdrop-blur-lg z-50 px-2 pb-safe">
        <div className="flex justify-between items-center py-2">
          {navItems.slice(0, 5).map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.name}
                href={item.href}
                prefetch={false}
                className={`flex flex-col items-center p-2 rounded-lg ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {item.icon}
                <span className="text-[10px] mt-1 font-medium">
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}