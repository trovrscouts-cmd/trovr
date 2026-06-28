"use client";
import { useState, useEffect, useRef } from "react";
import { Send, ArrowLeft, Search, CheckCheck, Check } from "lucide-react";

export default function InboxClient({ conversations, currentUserId, currentUserName, currentUserImage, initialConversationId }: any) {
  const [selectedConv, setSelectedConv] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isMobileView, setIsMobileView] = useState(false);

  const filteredConvs = conversations.filter((cp: any) => {
    const other = cp.conversation.participants[0]?.user;
    return other?.name?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const selectedConvData = conversations.find((cp: any) => cp.conversationId === selectedConv);
  const otherUser = selectedConvData?.conversation.participants[0]?.user;

  const loadMessages = async (conversationId: string) => {
    const res = await fetch(`/api/messages/conversation/${conversationId}`);
    const data = await res.json();
    setMessages(data.messages || []);
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const selectConversation = (convId: string) => {
    setSelectedConv(convId);
    setIsMobileView(true);
    loadMessages(convId);
  };

  useEffect(() => {
    if (initialConversationId) {
      selectConversation(initialConversationId);
    }
  }, [initialConversationId]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !otherUser || isSending) return;
    setIsSending(true);
    
    const optimisticMsg = {
      id: Date.now().toString(),
      content: newMessage,
      senderId: currentUserId,
      createdAt: new Date(),
      status: "SENT",
    };
    setMessages(prev => [...prev, optimisticMsg]);
    setNewMessage("");
    
    const res = await fetch("/api/messages/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId: otherUser.id, content: newMessage }),
    });
    
    if (!res.ok) {
      setMessages(prev => prev.filter(m => m.id !== optimisticMsg.id));
      alert("Failed to send message. Please try again.");
    }
    
    setIsSending(false);
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="h-[calc(100vh-80px)] flex border border-[#1E3320] rounded-2xl overflow-hidden bg-[#0D1F0F]">
      
      {/* Sidebar — conversation list */}
      <div className={`${isMobileView ? "hidden md:flex" : "flex"} flex-col w-full md:w-80 border-r border-[#1E3320] bg-[#111D12]`}>
        <div className="p-4 border-b border-[#1E3320]">
          <h2 className="font-bold text-white text-lg mb-3">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#8B949E]" />
            <input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-[#0D1F0F] border border-[#1E3320] rounded-xl pl-9 pr-3 py-2 text-sm text-white placeholder:text-[#8B949E] focus:outline-none focus:border-[#FF6B1A]"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {filteredConvs.length === 0 ? (
            <div className="p-8 text-center text-[#8B949E]">
              <p className="text-4xl mb-3">💬</p>
              <p className="font-medium">No messages yet</p>
              <p className="text-xs mt-1">When scouts message you, they'll appear here</p>
            </div>
          ) : (
            filteredConvs.map((cp: any) => {
              const other = cp.conversation.participants[0]?.user;
              const lastMsg = cp.conversation.messages[0];
              const isSelected = selectedConv === cp.conversationId;
              const isUnread = lastMsg && lastMsg.receiverId === currentUserId && lastMsg.status !== "READ";
              
              return (
                <button
                  key={cp.conversationId}
                  onClick={() => selectConversation(cp.conversationId)}
                  className={`w-full flex items-center gap-3 p-4 border-b border-[#1E3320]/50 hover:bg-[#1A2E1C] transition-colors text-left ${isSelected ? "bg-[#1A2E1C] border-l-2 border-l-[#FF6B1A]" : ""}`}
                >
                  <div className="relative flex-shrink-0">
                    <div className="w-11 h-11 rounded-full bg-[#1A5C38] overflow-hidden flex items-center justify-center text-white font-bold">
                      {other?.image ? <img src={other.image} className="w-full h-full object-cover" /> : other?.name?.charAt(0)}
                    </div>
                    {isUnread && <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-[#FF6B1A] rounded-full border-2 border-[#111D12]" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className={`text-sm font-semibold truncate ${isUnread ? "text-white" : "text-[#C8D5C9]"}`}>{other?.name}</p>
                      <p className="text-[10px] text-[#8B949E] flex-shrink-0 ml-2">{lastMsg ? getTimeAgo(new Date(lastMsg.createdAt)) : ""}</p>
                    </div>
                    <p className={`text-xs truncate mt-0.5 ${isUnread ? "text-[#C8D5C9] font-medium" : "text-[#8B949E]"}`}>
                      {lastMsg?.senderId === currentUserId ? "You: " : ""}{lastMsg?.content || "Start a conversation"}
                    </p>
                    <p className="text-[10px] text-[#8B949E] capitalize mt-0.5">{other?.role?.toLowerCase()} · {other?.profile?.organization || other?.profile?.state || ""}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className={`${!isMobileView && !selectedConv ? "hidden md:flex" : "flex"} flex-col flex-1 bg-[#0D1F0F]`}>
        {!selectedConv ? (
          <div className="flex-1 flex flex-col items-center justify-center text-[#8B949E]">
            <p className="text-5xl mb-4">🏏</p>
            <p className="font-semibold text-lg text-white">Select a conversation</p>
            <p className="text-sm mt-1">Choose from your messages on the left</p>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div className="flex items-center gap-3 p-4 border-b border-[#1E3320] bg-[#111D12]">
              <button onClick={() => { setSelectedConv(null); setIsMobileView(false); }} className="md:hidden p-1.5 rounded-lg hover:bg-white/10 text-[#8B949E]">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="w-10 h-10 rounded-full bg-[#1A5C38] overflow-hidden flex items-center justify-center text-white font-bold">
                {otherUser?.image ? <img src={otherUser.image} className="w-full h-full object-cover" /> : otherUser?.name?.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-white">{otherUser?.name}</p>
                <p className="text-xs text-[#8B949E] capitalize">{otherUser?.role?.toLowerCase()} · {otherUser?.profile?.organization || otherUser?.profile?.state}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-[#8B949E] text-sm">
                  <p>Send a message to start the conversation 👋</p>
                </div>
              ) : (
                messages.map((msg: any) => {
                  const isMe = msg.senderId === currentUserId;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${isMe ? "bg-[#FF6B1A] text-white rounded-br-sm" : "bg-[#152018] text-[#C8D5C9] border border-[#1E3320] rounded-bl-sm"}`}>
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                        <div className={`flex items-center gap-1 mt-1 ${isMe ? "justify-end" : "justify-start"}`}>
                          <p className="text-[10px] opacity-70">{getTimeAgo(new Date(msg.createdAt))}</p>
                          {isMe && (
                            msg.status === "READ" ? <CheckCheck className="w-3 h-3 opacity-70" /> : <Check className="w-3 h-3 opacity-70" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message input */}
            <div className="p-4 border-t border-[#1E3320] bg-[#111D12]">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()}
                  className="flex-1 bg-[#0D1F0F] border border-[#1E3320] rounded-2xl px-4 py-3 text-sm text-white placeholder:text-[#8B949E] focus:outline-none focus:border-[#FF6B1A] transition-colors"
                />
                <button
                  onClick={sendMessage}
                  disabled={isSending || !newMessage.trim()}
                  className="p-3 rounded-2xl bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 disabled:opacity-40 text-white transition-all active:scale-95"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  const days = Math.floor(seconds / 86400);
  return days === 1 ? "Yesterday" : `${days}d ago`;
}
