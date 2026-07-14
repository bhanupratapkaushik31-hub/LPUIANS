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
          className="cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-bold text-slate-400"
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
        className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700 transition hover:bg-blue-100/80 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shadow-sm"
      >
        {isLoading
          ? "Updating..."
          : currentRole === "ADMIN"
            ? "Make User"
            : "Make Admin"}
      </button>

      {error && (
        <p className="text-xs font-semibold text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}