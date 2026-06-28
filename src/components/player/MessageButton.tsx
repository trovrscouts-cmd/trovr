"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare, Loader2 } from "lucide-react";

export default function MessageButton({ recipientId, recipientName }: { recipientId: string, recipientName: string }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!message.trim()) return;
    setLoading(true);
    
    try {
      const res = await fetch("/api/messages/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // FIX: was sending "recipientId" but API expects "receiverId"
        body: JSON.stringify({ receiverId: recipientId, content: message }),
      });
      
      if (res.ok) {
        setOpen(false);
        setMessage("");
        alert("Message sent successfully!");
      } else {
        alert("Failed to send message.");
      }
    } catch (e) {
      alert("Error sending message.");
    }
    
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={
        <Button className="w-full flex items-center gap-2">
          <MessageSquare className="w-4 h-4" /> Message Player
        </Button>
      } />
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-white">Message {recipientName}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4">
          <Textarea 
            placeholder="Type your message here..."
            className="min-h-[120px] bg-background border-border text-foreground"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <Button onClick={handleSend} disabled={loading || !message.trim()} className="self-end">
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Send Message
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
