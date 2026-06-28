"use client";
import { useState } from "react";
import { Heart, MessageCircle, Share2, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { toggleLike } from "@/app/actions/community";
import CommentSection from "./CommentSection";

export default function PostCard({ post, currentUserId }: { post: any; currentUserId?: string }) {
  const [showComments, setShowComments] = useState(false);
  const [liked, setLiked] = useState(post.likes?.some((l: any) => l.userId === currentUserId));
  const [likeCount, setLikeCount] = useState(post._count?.likes || 0);
  const [isLiking, setIsLiking] = useState(false);

  const handleLike = async () => {
    if (isLiking || !currentUserId) return;
    setIsLiking(true);
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);
    await toggleLike(post.id);
    setIsLiking(false);
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/community/post/${post.id}`;
    if (navigator.share) {
      await navigator.share({ title: `${post.user.name} on Trovr`, text: post.content || "", url });
    } else {
      await navigator.clipboard.writeText(url);
      alert("Link copied to clipboard!");
    }
  };



  const user = post.user;
  const profile = user?.profile;
  const timeAgo = getTimeAgo(new Date(post.createdAt));

  return (
    <div className="bg-[#152018] border border-[#1E3320] rounded-2xl overflow-hidden hover:border-[#FF6B1A]/30 transition-colors group">
      {/* Post Header */}
      <div className="flex items-start gap-3 p-4 pb-3">
        <Link href={getProfileLink(user.role, user.id)}>
          <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#1E3320] group-hover:border-[#FF6B1A]/50 transition-colors flex-shrink-0">
            {user.image ? (
              <img src={user.image} alt={user.name || "User"} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-[#1A5C38] flex items-center justify-center text-white font-bold">
                {user.name?.charAt(0)}
              </div>
            )}
          </div>
        </Link>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link href={getProfileLink(user.role, user.id)} className="font-bold text-white hover:text-[#FF6B1A] transition-colors text-sm">
              {user.name}
            </Link>
            {user.role && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FF6B1A]/15 text-[#FF6B1A] font-medium capitalize">
                {user.role.toLowerCase()}
              </span>
            )}
            {profile?.isVerified && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#22C55E]/15 text-[#22C55E] font-medium">✓ Verified</span>
            )}
            {profile?.academyVerified && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F5C842]/15 text-[#F5C842] font-medium">🏫 Academy</span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5 text-xs text-[#8B949E]">
            {profile?.playerRole && <span>{profile.playerRole.replace("_", " ").toLowerCase()}</span>}
            {profile?.state && <><span>·</span><span>{profile.city}, {profile.state}</span></>}
            <span>·</span>
            <span>{timeAgo}</span>
          </div>
        </div>
        
        <button className="p-1.5 rounded-full hover:bg-white/10 text-[#8B949E] opacity-0 group-hover:opacity-100 transition-all">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Post Content */}
      {post.content && (
        <div className="px-4 pb-3 text-[15px] text-[#C8D5C9] leading-relaxed whitespace-pre-wrap">
          {post.content}
        </div>
      )}

      {/* Media */}
      {post.imageUrl && (
        <div className="w-full border-y border-[#1E3320]">
          <img src={post.imageUrl} alt="Post image" className="w-full max-h-[500px] object-cover" />
        </div>
      )}
      {post.videoUrl && (
        <div className="w-full border-y border-[#1E3320]">
          <video src={post.videoUrl} controls className="w-full max-h-[500px]" />
        </div>
      )}
      {post.clip && (
        <div className="w-full border-y border-[#1E3320] bg-black aspect-video">
          <iframe
            src={getEmbedUrl(post.clip.url)}
            className="w-full h-full border-0"
            allowFullScreen
          />
        </div>
      )}

      {/* Action Bar */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-1">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all active:scale-95 ${
              liked ? "bg-red-500/15 text-red-400" : "hover:bg-white/5 text-[#8B949E] hover:text-white"
            }`}
          >
            <Heart className={`w-4 h-4 ${liked ? "fill-red-400" : ""}`} />
            <span className="text-xs font-semibold">{likeCount}</span>
          </button>
          
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white/5 text-[#8B949E] hover:text-white transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="text-xs font-semibold">{post._count?.comments || 0}</span>
          </button>
          
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white/5 text-[#8B949E] hover:text-white transition-colors"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && <CommentSection postId={post.id} currentUserId={currentUserId} initialComments={post.comments || []} />}
    </div>
  );
}

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86400)}d`;
}

function getEmbedUrl(url: string): string {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com")) {
      const id = u.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : url;
    }
    if (u.hostname === "youtu.be") return `https://www.youtube.com/embed${u.pathname}`;
    if (u.hostname.includes("vimeo.com")) return `https://player.vimeo.com/video${u.pathname}`;
    return url;
  } catch { return url; }
}

function getProfileLink(role: string, id: string): string {
  if (!role) return `/player/${id}`;
  switch (role.toUpperCase()) {
    case "COACH": return `/coach-public/${id}`;
    case "SCOUT": return `/scout-public/${id}`;
    case "ACADEMY": return `/academy-public/${id}`;
    default: return `/player/${id}`;
  }
}
