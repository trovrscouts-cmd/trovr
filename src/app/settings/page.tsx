import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import BackButton from "@/components/ui/BackButton";
import DeleteAccountButton from "./DeleteAccountButton";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/signin");

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-8 py-8 px-4">
      <BackButton />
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

      {/* Change password (only for credential users) */}
      {user?.password && (
        <Card className="border-border bg-card">
          <CardHeader><CardTitle className="text-white">Change Password</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">Password change via email reset link.</p>
            <Button variant="secondary">Send password reset email</Button>
          </CardContent>
        </Card>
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
