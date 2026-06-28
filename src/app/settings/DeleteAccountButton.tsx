"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { deleteAccount } from "../actions/settings";
import { signOut } from "next-auth/react";

export default function DeleteAccountButton() {
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    if (confirm("Are you absolutely sure you want to delete your account? This action cannot be undone.")) {
      setIsLoading(true);
      try {
        await deleteAccount();
        await signOut({ callbackUrl: "/" });
      } catch (error) {
        console.error("Failed to delete account:", error);
        alert("An error occurred while deleting your account. Please try again.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <Button 
      variant="destructive" 
      onClick={handleDelete}
      disabled={isLoading}
    >
      {isLoading ? "Deleting..." : "Delete Account"}
    </Button>
  );
}
