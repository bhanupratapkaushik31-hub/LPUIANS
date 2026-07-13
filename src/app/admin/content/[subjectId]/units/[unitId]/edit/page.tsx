"use client";

import Link from "next/link";
import { FormEvent, use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type EditUnitPageProps = {
  params: Promise<{
    subjectId: string;
    unitId: string;
  }>;
};

type UnitData = {
  id: string;
  number: number;
  title: string;
  description: string | null;
};

export default function EditUnitPage({
  params,
}: EditUnitPageProps) {
  const { subjectId, unitId } = use(params);
  const router = useRouter();

  const [number, setNumber] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  // Load existing unit data
  useEffect(() => {
    async function loadUnit() {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(
          `/api/admin/subjects/${subjectId}/units/${unitId}`
        );

        const data = await response.json();

        if (!response.ok) {
          setError(
            data.error || "Failed to load unit."
          );
          return;
        }

        const unit: UnitData = data.unit;

        setNumber(String(unit.number));
        setTitle(unit.title);
        setDescription(unit.description || "");
      } catch (error) {
        console.error("Load unit error:", error);

        setError(
          "Something went wrong while loading the unit."
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadUnit();
  }, [subjectId, unitId]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      setIsSaving(true);
      setError("");

      const response = await fetch(
        `/api/admin/subjects/${subjectId}/units/${unitId}`,
        {
          method: "PATCH",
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
          data.error || "Failed to update unit."
        );
        return;
      }

      router.push(`/admin/content/${subjectId}`);
      router.refresh();
    } catch (error) {
      console.error("Update unit error:", error);

      setError(
        "Something went wrong while updating the unit."
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <p className="text-slate-400">
          Loading unit...
        </p>
      </main>
    );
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
            Edit Unit
          </h1>

          <p className="mt-3 text-slate-400">
            Update the unit number, title and description.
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
              className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500"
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
              className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500"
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
              className="mt-2 w-full resize-none rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500"
            />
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