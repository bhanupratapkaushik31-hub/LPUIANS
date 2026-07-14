"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type PYQProgressButtonProps = {
  pyqId: string;
  initialCompleted: boolean;
};

export default function PYQProgressButton({
  pyqId,
  initialCompleted,
}: PYQProgressButtonProps) {
  const router = useRouter();

  const [completed, setCompleted] =
    useState(initialCompleted);

  const [isSaving, setIsSaving] =
    useState(false);

  async function toggleProgress() {
    if (isSaving) {
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(
        "/api/progress/pyq",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            pyqId,
            completed: !completed,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to update PYQ progress"
        );
      }

      const data = await response.json();

      setCompleted(data.completed);

      // Refresh server components so progress
      // updates everywhere
      router.refresh();
    } catch (error) {
      console.error(
        "Failed to update PYQ progress:",
        error
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggleProgress}
      disabled={isSaving}
      className={`mt-4 inline-flex w-full items-center justify-center rounded-lg border px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
        completed
          ? "border-green-500/30 bg-green-500/10 text-green-400 hover:bg-green-500/20"
          : "border-white/10 bg-white/5 text-slate-300 hover:border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-400"
      }`}
    >
      {isSaving
        ? "Saving..."
        : completed
          ? "✓ Completed"
          : "Mark as Completed"}
    </button>
  );
}