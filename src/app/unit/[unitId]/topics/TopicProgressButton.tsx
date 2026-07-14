"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type TopicProgressButtonProps = {
  topicId: string;
  initialCompleted: boolean;
};

export default function TopicProgressButton({
  topicId,
  initialCompleted,
}: TopicProgressButtonProps) {
  const router = useRouter();

  const [completed, setCompleted] =
    useState(initialCompleted);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState("");

  async function handleToggleProgress() {
    try {
      setIsUpdating(true);
      setError("");

      const newCompletedStatus = !completed;

      const response = await fetch(
        "/api/progress/topic",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            topicId,
            completed: newCompletedStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error ||
            "Unable to update topic progress."
        );
        return;
      }

      setCompleted(data.progress.completed);

      // Refresh server data so counts and progress bar update
      router.refresh();
    } catch (error) {
      console.error(
        "Topic progress update error:",
        error
      );

      setError(
        "Something went wrong while updating progress."
      );
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={handleToggleProgress}
        disabled={isUpdating}
        className={`inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${
          completed
            ? "border border-green-200 bg-green-50 text-green-700 hover:bg-green-100/80"
            : "bg-blue-600 text-white hover:bg-blue-500"
        }`}
      >
        {isUpdating
          ? "Updating..."
          : completed
            ? "✓ Completed"
            : "Mark as Complete"}
      </button>

      {completed && (
        <p className="mt-2 text-xs text-slate-400 font-medium">
          Click again if you want to mark this topic as incomplete.
        </p>
      )}

      {error && (
        <p className="mt-3 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}