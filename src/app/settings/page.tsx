import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import BackButton from "@/components/ui/BackButton";
import DeleteAccountButton from "./DeleteAccountButton";
import Link from "next/link";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-8 py-8 px-4">
      <BackButton href="/settings" />
      <h1 className="text-3xl font-heading font-bold text-white">Account Settings</h1>
      
      {/* Account info */}
      <Card className="border-border bg-card">
        <CardHeader><CardTitle className="text-white">Account Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label>Email</Label>
            <Input value={user?.email || ""} disabled className="opacity-60 bg-muted/50" />
            <p className="text-xs text-muted-foreground">Email cannot be changed.</p>
          </div>
          <div className="space-y-1">
            <Label>Role</Label>
            <Input value={user?.role || ""} disabled className="opacity-60 capitalize bg-muted/50" />
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Link href="/settings/security" className="block">
        <Card className="hover:border-accent/50 transition-colors cursor-pointer bg-[#0D1F0F]">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="font-bold text-white">Security & Privacy</p>
              <p className="text-muted-foreground text-sm">Update password and visibility</p>
            </div>
            <span className="text-accent text-sm">→</span>
          </CardContent>
        </Card>
      </Link>

      {/* Subscription */}
      <Link href="/settings/subscription" className="block">
        <Card className="hover:border-accent/50 transition-colors cursor-pointer bg-[#0D1F0F]">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="font-bold text-white">Subscription</p>
              <p className="text-muted-foreground text-sm">Manage your Pro plan and billing</p>
            </div>
            <span className="text-accent text-sm">→</span>
          </CardContent>
        </Card>
      </Link>

      {/* WhatsApp Bot — Players only */}
      {user?.role === "PLAYER" && (
        <Link href="/settings/whatsapp" className="block">
          <Card className="hover:border-accent/50 transition-colors cursor-pointer bg-[#0D1F0F]">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="font-bold text-white flex items-center gap-2">
                  WhatsApp Stats Bot
                  <span className="text-xs px-2 py-0.5 bg-[#25D366]/20 text-[#25D366] rounded-full font-medium">Free</span>
                </p>
                <p className="text-muted-foreground text-sm">Log match stats by WhatsApp message</p>
              </div>
              <span className="text-accent text-sm">→</span>
            </CardContent>
          </Card>
        </Link>
      )}

      {/* Danger zone */}
      <Card className="border-destructive/30 bg-destructive/5">
        <CardHeader><CardTitle className="text-destructive">Danger Zone</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">Once you delete your account, there is no going back.</p>
          <DeleteAccountButton />
        </CardContent>
      </Card>
    </div>
  );
}
