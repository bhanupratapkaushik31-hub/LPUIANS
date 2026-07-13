"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type DeleteTopicButtonProps = {
  subjectId: string;
  unitId: string;
  topicId: string;
  topicTitle: string;
};

export default function DeleteTopicButton({
  subjectId,
  unitId,
  topicId,
  topicTitle,
}: DeleteTopicButtonProps) {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${topicTitle}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const response = await fetch(
        `/api/admin/subjects/${subjectId}/units/${unitId}/topics/${topicId}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error || "Failed to delete topic."
        );
        return;
      }

      router.refresh();
    } catch (error) {
      console.error("Delete topic error:", error);

      setError(
        "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleDelete}
        disabled={isLoading}
        className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? "Deleting..." : "Delete"}
      </button>

      {error && (
        <p className="mt-2 text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}