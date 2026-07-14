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
    <div className="w-full">
      <button
        type="button"
        onClick={handleDelete}
        disabled={isDeleting}
        className="w-full rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-100/80 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shadow-sm text-center"
      >
        {isDeleting ? "Deleting..." : "Delete Unit"}
      </button>

      {error && (
        <p className="mt-2 text-xs font-semibold text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}