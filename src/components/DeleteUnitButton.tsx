"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type DeleteUnitButtonProps = {
  subjectId: string;
  unitId: string;
  unitNumber: number;
};

export default function DeleteUnitButton({
  subjectId,
  unitId,
  unitNumber,
}: DeleteUnitButtonProps) {
  const router = useRouter();

  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to delete Unit ${unitNumber}? All content inside this unit will also be deleted.`
    );

    if (!confirmed) {
      return;
    }

    try {
      setIsDeleting(true);
      setError("");

      const response = await fetch(
        `/api/admin/subjects/${subjectId}/units/${unitId}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete unit.");
      }

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while deleting the unit."
      );

      setIsDeleting(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleDelete}
        disabled={isDeleting}
        className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isDeleting ? "Deleting..." : "Delete Unit"}
      </button>

      {error && (
        <p className="mt-2 max-w-xs text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}