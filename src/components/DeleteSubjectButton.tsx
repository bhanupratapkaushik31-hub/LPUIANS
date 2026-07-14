"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type DeleteSubjectButtonProps = {
  subjectId: string;
  subjectCode: string;
};

export default function DeleteSubjectButton({
  subjectId,
  subjectCode,
}: DeleteSubjectButtonProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${subjectCode}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setIsDeleting(true);

      const response = await fetch(
        `/api/admin/subjects/${subjectId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const data = await response.json();
        alert(data.error || "Failed to delete subject.");
        return;
      }

      router.refresh();
    } catch (error) {
      console.error("Delete subject error:", error);
      alert("Something went wrong while deleting the subject.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-100/80 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer shadow-sm"
    >
      {isDeleting ? "Deleting..." : "Delete"}
    </button>
  );
}