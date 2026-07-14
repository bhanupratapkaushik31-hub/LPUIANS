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
      className={`mt-4 inline-flex w-full items-center justify-center rounded-xl border px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer shadow-sm ${
        completed
          ? "border-green-200 bg-green-50 text-green-700 hover:bg-green-100/80"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-blue-600 hover:border-blue-200"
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