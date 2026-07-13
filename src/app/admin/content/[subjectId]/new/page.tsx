"use client";

import Link from "next/link";
import { FormEvent, use, useState } from "react";
import { useRouter } from "next/navigation";

type NewUnitPageProps = {
  params: Promise<{
    subjectId: string;
  }>;
};

export default function NewUnitPage({
  params,
}: NewUnitPageProps) {
  const { subjectId } = use(params);

  const router = useRouter();

  const [number, setNumber] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      setIsLoading(true);
      setError("");

      const response = await fetch(
        `/api/admin/subjects/${subjectId}/units`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            number: Number(number),
            title,
            description,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error || "Failed to create unit."
        );
        return;
      }

      router.push(`/admin/content/${subjectId}`);
      router.refresh();
    } catch (error) {
      console.error("Create unit error:", error);

      setError(
        "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-2xl">
        {/* Back Button */}
        <Link
          href={`/admin/content/${subjectId}`}
          className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
        >
          ← Back to Subject Content
        </Link>

        {/* Header */}
        <div className="mt-8">
          <p className="text-sm font-semibold text-blue-400">
            LPUIANS Administration
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Add New Unit
          </h1>

          <p className="mt-3 text-slate-400">
            Add a new unit to this subject.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-10 space-y-6 rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8"
        >
          {/* Unit Number */}
          <div>
            <label
              htmlFor="number"
              className="block text-sm font-semibold text-slate-300"
            >
              Unit Number
            </label>

            <input
              id="number"
              type="number"
              min="1"
              required
              value={number}
              onChange={(event) =>
                setNumber(event.target.value)
              }
              placeholder="Example: 1"
              className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* Unit Title */}
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-semibold text-slate-300"
            >
              Unit Title
            </label>

            <input
              id="title"
              type="text"
              required
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder="Example: Introduction to Programming"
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
              placeholder="Brief description of this unit..."
              className="mt-2 w-full resize-none rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4">
              <p className="text-sm text-red-400">
                {error}
              </p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading
                ? "Creating Unit..."
                : "Create Unit"}
            </button>

            <Link
              href={`/admin/content/${subjectId}`}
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