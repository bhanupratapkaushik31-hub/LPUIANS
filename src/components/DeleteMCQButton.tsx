"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type DeleteMCQButtonProps = {
  subjectId: string;
  unitId: string;
  mcqId: string;
  question: string;
};

export default function DeleteMCQButton({
  subjectId,
  unitId,
  mcqId,
  question,
}: DeleteMCQButtonProps) {
  const router = useRouter();

  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to delete this MCQ?\n\n"${question}"`
    );

    if (!confirmed) {
      return;
    }

    try {
      setIsDeleting(true);
      setError("");

      const response = await fetch(
        `/api/admin/subjects/${subjectId}/units/${unitId}/mcqs/${mcqId}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error || "Failed to delete MCQ."
        );
        return;
      }

      router.refresh();
    } catch (error) {
      console.error("Delete MCQ error:", error);

      setError(
        "Something went wrong while deleting the MCQ."
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleDelete}
        disabled={isDeleting}
        className="inline-flex items-center justify-center rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isDeleting ? "Deleting..." : "Delete"}
      </button>

      {error && (
        <p className="mt-2 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}