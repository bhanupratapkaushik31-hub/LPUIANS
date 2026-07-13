"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type NoteProgressButtonProps = {
  noteId: string;
  initialCompleted: boolean;
};

export default function NoteProgressButton({
  noteId,
  initialCompleted,
}: NoteProgressButtonProps) {
  const router = useRouter();

  const [completed, setCompleted] =
    useState(initialCompleted);

  const [loading, setLoading] =
    useState(false);

  async function toggleProgress() {
    if (loading) {
      return;
    }

    setLoading(true);

    const newCompletedStatus = !completed;

    try {
      const response = await fetch(
        "/api/progress/note",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            noteId,
            completed: newCompletedStatus,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to update note progress"
        );
      }

      setCompleted(newCompletedStatus);

      // Refresh server data
      router.refresh();
    } catch (error) {
      console.error(
        "Failed to update note progress:",
        error
      );

      alert(
        "Something went wrong while updating note progress."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggleProgress}
      disabled={loading}
      className={`mt-6 inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
        completed
          ? "border border-green-500/30 bg-green-500/10 text-green-400 hover:bg-green-500/20"
          : "bg-blue-600 text-white hover:bg-blue-500"
      }`}
    >
      {loading
        ? "Updating..."
        : completed
          ? "✓ Completed — Mark as Incomplete"
          : "Mark Note as Complete"}
    </button>
  );
}