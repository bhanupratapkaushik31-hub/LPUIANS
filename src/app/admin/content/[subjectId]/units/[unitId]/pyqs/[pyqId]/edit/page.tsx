"use client";

import Link from "next/link";
import {
  FormEvent,
  use,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";

type EditPYQPageProps = {
  params: Promise<{
    subjectId: string;
    unitId: string;
    pyqId: string;
  }>;
};

type PYQData = {
  id: string;
  title: string;
  year: number | null;
  description: string | null;
  fileUrl: string | null;
};

export default function EditPYQPage({
  params,
}: EditPYQPageProps) {
  const { subjectId, unitId, pyqId } = use(params);

  const router = useRouter();

  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [description, setDescription] = useState("");
  const [fileUrl, setFileUrl] = useState("");

  const [isLoadingPYQ, setIsLoadingPYQ] =
    useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  // Load existing PYQ
  useEffect(() => {
    async function loadPYQ() {
      try {
        setIsLoadingPYQ(true);
        setError("");

        const response = await fetch(
          `/api/admin/subjects/${subjectId}/units/${unitId}/pyqs/${pyqId}`
        );

        const data = await response.json();

        if (!response.ok) {
          setError(
            data.error || "Failed to load PYQ."
          );
          return;
        }

        const pyq: PYQData = data.pyq;

        setTitle(pyq.title);
        setYear(
          pyq.year !== null
            ? String(pyq.year)
            : ""
        );
        setDescription(pyq.description || "");
        setFileUrl(pyq.fileUrl || "");
      } catch (error) {
        console.error("Load PYQ error:", error);

        setError(
          "Something went wrong while loading the PYQ."
        );
      } finally {
        setIsLoadingPYQ(false);
      }
    }

    loadPYQ();
  }, [subjectId, unitId, pyqId]);

  // Update PYQ
  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      setIsSaving(true);
      setError("");

      const response = await fetch(
        `/api/admin/subjects/${subjectId}/units/${unitId}/pyqs/${pyqId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title,
            year: year ? Number(year) : null,
            description,
            fileUrl,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error || "Failed to update PYQ."
        );
        return;
      }

      router.push(
        `/admin/content/${subjectId}/units/${unitId}/pyqs`
      );

      router.refresh();
    } catch (error) {
      console.error("Update PYQ error:", error);

      setError(
        "Something went wrong while updating the PYQ."
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoadingPYQ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <p className="text-slate-400">
          Loading PYQ...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-3xl">
        {/* Back Button */}
        <Link
          href={`/admin/content/${subjectId}/units/${unitId}/pyqs`}
          className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
        >
          ← Back to PYQs
        </Link>

        {/* Header */}
        <div className="mt-8">
          <p className="text-sm font-semibold text-blue-400">
            LPUIANS Administration
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Edit PYQ
          </h1>

          <p className="mt-3 text-slate-400">
            Update the previous year question details and
            resource link.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-8 rounded-lg border border-red-500/20 bg-red-500/10 p-4">
            <p className="text-sm text-red-400">
              {error}
            </p>
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-10 space-y-6 rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8"
        >
          {/* PYQ Title */}
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-semibold text-slate-300"
            >
              PYQ Title
            </label>

            <input
              id="title"
              type="text"
              required
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder="Example: End Term Examination"
              className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* Year */}
          <div>
            <label
              htmlFor="year"
              className="block text-sm font-semibold text-slate-300"
            >
              Year
              <span className="ml-2 font-normal text-slate-500">
                Optional
              </span>
            </label>

            <input
              id="year"
              type="number"
              min="1900"
              max={new Date().getFullYear()}
              value={year}
              onChange={(event) =>
                setYear(event.target.value)
              }
              placeholder="Example: 2025"
              className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-slate-300"
            >
              Description
              <span className="ml-2 font-normal text-slate-500">
                Optional
              </span>
            </label>

            <textarea
              id="description"
              rows={5}
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Brief information about this question paper..."
              className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* File URL */}
          <div>
            <label
              htmlFor="fileUrl"
              className="block text-sm font-semibold text-slate-300"
            >
              File URL
              <span className="ml-2 font-normal text-slate-500">
                Optional
              </span>
            </label>

            <input
              id="fileUrl"
              type="url"
              value={fileUrl}
              onChange={(event) =>
                setFileUrl(event.target.value)
              }
              placeholder="https://example.com/question-paper.pdf"
              className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Paste the direct link to the question paper or
              exam resource.
            </p>
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving
                ? "Saving Changes..."
                : "Save Changes"}
            </button>

            <Link
              href={`/admin/content/${subjectId}/units/${unitId}/pyqs`}
              className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold transition hover:bg-white/10"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}