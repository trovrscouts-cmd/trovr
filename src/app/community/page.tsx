import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import CreatePostForm from "./CreatePostForm";
import PostCard from "./PostCard";
import { LayoutDashboard } from "lucide-react";

export default async function CommunityFeedPage() {
  const session = await auth();
  const role = (session?.user as any)?.role?.toLowerCase();

  const posts = await prisma.post.findMany({
    include: {
      user: { include: { profile: true } },
      clip: true,
      comments: { include: { user: true }, orderBy: { createdAt: "asc" } },
      _count: { select: { comments: true, likes: true } },
      likes: session?.user?.id ? { where: { userId: session.user.id } } : false
    },
    orderBy: { createdAt: "desc" },
    take: 50
  });

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto pt-6 pb-24 px-4 bg-[#0F1A10] min-h-screen">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-3xl font-heading font-black text-white tracking-tight">The Dugout 🏏</h1>
        {session?.user && role && (
          <Link
            href={`/dashboard/${role}`}
            className="flex items-center gap-2 px-4 py-2 bg-[#152018] border border-[#1E3320] rounded-xl text-white text-sm font-medium hover:border-[#FF6B1A]/50 hover:text-[#FF6B1A] transition-colors"
          >
            <LayoutDashboard className="w-4 h-4" /> Dashboard
          </Link>
        )}
      </div>

      {session?.user?.id && (
        <CreatePostForm userName={session.user.name || "User"} userImage={session.user.image || undefined} />
      )}

      <div className="flex flex-col gap-4">
        {posts.map(post => (
          <PostCard key={post.id} post={post} currentUserId={session?.user?.id} />
        ))}

        {posts.length === 0 && (
          <div className="py-20 text-center text-[#8B949E]">
            <p className="text-lg">No posts yet.</p>
            <p className="text-sm">Be the first to step onto The Dugout!</p>
          </div>
        )}
      </div>

      {session?.user && role && (
        <Link
          href={`/dashboard/${role}`}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-5 py-3 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold rounded-full shadow-2xl transition-all active:scale-95"
        >
          <LayoutDashboard className="w-4 h-4" /> Dashboard
        </Link>
      )}
    </div>
  );
}
