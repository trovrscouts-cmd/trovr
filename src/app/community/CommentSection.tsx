"use client";
import { useState } from "react";
import { Send, ChevronDown, ChevronUp } from "lucide-react";
import { createComment } from "@/app/actions/community";

export default function CommentSection({ postId, currentUserId, initialComments }: {
  postId: string;
  currentUserId?: string;
  initialComments: any[];
}) {
  const [comments, setComments] = useState(initialComments.filter(c => !c.parentId));
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const handleComment = async () => {
    if (!newComment.trim()) return;
    setIsSubmitting(true);
    await createComment(postId, newComment);
    setNewComment("");
    // Optimistically add comment
    setComments(prev => [{
      id: Date.now().toString(),
      content: newComment,
      createdAt: new Date(),
      user: { name: "You", image: null },
      parentId: null,
      replies: [],
    }, ...prev]);
    setIsSubmitting(false);
  };

  const handleReply = async (parentId: string) => {
    if (!replyText.trim()) return;
    await createComment(postId, replyText, parentId);
    setReplyText("");
    setReplyingTo(null);
  };

  return (
    <div className="border-t border-[#1E3320] px-4 py-4 space-y-4">
      {/* Comment input */}
      {currentUserId && (
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Add a comment..."
            value={newComment}
            onChange={e => setNewComment(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleComment()}
            className="flex-1 bg-[#0D1F0F] border border-[#1E3320] rounded-full px-4 py-2 text-sm text-white placeholder:text-[#8B949E] focus:outline-none focus:border-[#FF6B1A] transition-colors"
          />
          <button
            onClick={handleComment}
            disabled={isSubmitting || !newComment.trim()}
            className="p-2 rounded-full bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 disabled:opacity-40 text-white transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Comments list */}
      <div className="space-y-4">
        {comments.map(comment => (
          <CommentItem
            key={comment.id}
            comment={comment}
            replies={initialComments.filter(c => c.parentId === comment.id)}
            currentUserId={currentUserId}
            onReply={setReplyingTo}
            replyingTo={replyingTo}
            replyText={replyText}
            onReplyTextChange={setReplyText}
            onSubmitReply={handleReply}
          />
        ))}
      </div>

      {comments.length === 0 && (
        <p className="text-center text-[#8B949E] text-sm py-4">No comments yet. Be the first! 🏏</p>
      )}
    </div>
  );
}

function CommentItem({ comment, replies, currentUserId, onReply, replyingTo, replyText, onReplyTextChange, onSubmitReply }: any) {
  const [showReplies, setShowReplies] = useState(false);
  const isReplying = replyingTo === comment.id;

  return (
    <div className="flex gap-2.5">
      <div className="w-8 h-8 rounded-full bg-[#1A5C38] flex items-center justify-center text-white text-xs font-bold flex-shrink-0 overflow-hidden">
        {comment.user?.image ? <img src={comment.user.image} className="w-full h-full object-cover" /> : comment.user?.name?.charAt(0) || "?"}
      </div>
      
      <div className="flex-1">
        <div className="bg-[#0D1F0F] rounded-2xl px-3 py-2">
          <p className="text-xs font-bold text-white mb-0.5">{comment.user?.name || "Unknown"}</p>
          <p className="text-sm text-[#C8D5C9]">{comment.content}</p>
        </div>
        
        <div className="flex items-center gap-3 mt-1 px-2">
          <span className="text-[10px] text-[#8B949E]">{getTimeAgo(new Date(comment.createdAt))}</span>
          {currentUserId && (
            <button
              onClick={() => onReply(isReplying ? null : comment.id)}
              className="text-[10px] text-[#8B949E] hover:text-[#FF6B1A] font-medium transition-colors"
            >
              Reply
            </button>
          )}
          {replies.length > 0 && (
            <button
              onClick={() => setShowReplies(!showReplies)}
              className="text-[10px] text-[#FF6B1A] font-medium flex items-center gap-0.5"
            >
              {showReplies ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {replies.length} {replies.length === 1 ? "reply" : "replies"}
            </button>
          )}
        </div>

        {/* Reply input */}
        {isReplying && (
          <div className="flex gap-2 mt-2">
            <input
              type="text"
              placeholder={`Reply to ${comment.user?.name}...`}
              value={replyText}
              onChange={e => onReplyTextChange(e.target.value)}
              onKeyDown={e => e.key === "Enter" && onSubmitReply(comment.id)}
              className="flex-1 bg-[#0D1F0F] border border-[#1E3320] rounded-full px-3 py-1.5 text-sm text-white placeholder:text-[#8B949E] focus:outline-none focus:border-[#FF6B1A]"
            />
            <button onClick={() => onSubmitReply(comment.id)} className="p-1.5 rounded-full bg-[#FF6B1A] text-white">
              <Send className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Nested replies */}
        {showReplies && replies.length > 0 && (
          <div className="mt-2 space-y-2 pl-2 border-l border-[#1E3320]">
            {replies.map((reply: any) => (
              <div key={reply.id} className="flex gap-2">
                <div className="w-6 h-6 rounded-full bg-[#1A5C38] flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0 overflow-hidden">
                  {reply.user?.image ? <img src={reply.user.image} className="w-full h-full object-cover" /> : reply.user?.name?.charAt(0) || "?"}
                </div>
                <div className="flex-1">
                  <div className="bg-[#0D1F0F] rounded-2xl px-3 py-2">
                    <p className="text-[10px] font-bold text-white mb-0.5">{reply.user?.name || "Unknown"}</p>
                    <p className="text-xs text-[#C8D5C9]">{reply.content}</p>
                  </div>
                  <span className="text-[10px] text-[#8B949E] ml-2 mt-0.5 inline-block">{getTimeAgo(new Date(reply.createdAt))}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function getTimeAgo(date: Date): string {
  if (!date || isNaN(date.getTime())) return "just now";
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86400)}d`;
}
