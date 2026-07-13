"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ChangeUserRoleButtonProps = {
  userId: string;
  currentRole: string;
  isCurrentUser: boolean;
};

export default function ChangeUserRoleButton({
  userId,
  currentRole,
  isCurrentUser,
}: ChangeUserRoleButtonProps) {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const newRole = currentRole === "ADMIN" ? "USER" : "ADMIN";

  async function handleRoleChange() {
    if (isCurrentUser) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to change this user's role from ${currentRole} to ${newRole}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role: newRole,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to update user role.");
        return;
      }

      router.refresh();
    } catch (error) {
      console.error("Change user role error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  if (isCurrentUser) {
    return (
      <div>
        <button
          type="button"
          disabled
          className="cursor-not-allowed rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-500"
        >
          Current Admin
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={handleRoleChange}
        disabled={isLoading}
        className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-400 transition hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading
          ? "Updating..."
          : currentRole === "ADMIN"
            ? "Make User"
            : "Make Admin"}
      </button>

      {error && (
        <p className="text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}