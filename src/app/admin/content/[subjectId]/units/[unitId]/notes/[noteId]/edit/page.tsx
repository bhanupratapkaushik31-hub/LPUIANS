"use client";

import Link from "next/link";
import {
  FormEvent,
  use,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";

type EditNotePageProps = {
  params: Promise<{
    subjectId: string;
    unitId: string;
    noteId: string;
  }>;
};

type NoteData = {
  id: string;
  order: number;
  title: string;
  description: string | null;
  content: string | null;
  fileUrl: string | null;
};

export default function EditNotePage({
  params,
}: EditNotePageProps) {
  const { subjectId, unitId, noteId } = use(params);

  const router = useRouter();

  const [order, setOrder] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [fileUrl, setFileUrl] = useState("");

  const [isLoadingNote, setIsLoadingNote] =
    useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  // Load existing note data
  useEffect(() => {
    async function loadNote() {
      try {
        setIsLoadingNote(true);
        setError("");

        const response = await fetch(
          `/api/admin/subjects/${subjectId}/units/${unitId}/notes/${noteId}`
        );

        const data = await response.json();

        if (!response.ok) {
          setError(
            data.error || "Failed to load note."
          );
          return;
        }

        const note: NoteData = data.note;

        setOrder(String(note.order));
        setTitle(note.title);
        setDescription(note.description || "");
        setContent(note.content || "");
        setFileUrl(note.fileUrl || "");
      } catch (error) {
        console.error("Load note error:", error);

        setError(
          "Something went wrong while loading the note."
        );
      } finally {
        setIsLoadingNote(false);
      }
    }

    loadNote();
  }, [subjectId, unitId, noteId]);

  // Update note
  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      setIsSaving(true);
      setError("");

      const response = await fetch(
        `/api/admin/subjects/${subjectId}/units/${unitId}/notes/${noteId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            order: Number(order),
            title,
            description,
            content,
            fileUrl,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error || "Failed to update note."
        );
        return;
      }

      router.push(
        `/admin/content/${subjectId}/units/${unitId}/notes`
      );

      router.refresh();
    } catch (error) {
      console.error("Update note error:", error);

      setError(
        "Something went wrong while updating the note."
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoadingNote) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <p className="text-slate-400">
          Loading note...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-3xl">
        {/* Back Button */}
        <Link
          href={`/admin/content/${subjectId}/units/${unitId}/notes`}
          className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
        >
          ← Back to Notes
        </Link>

        {/* Header */}
        <div className="mt-8">
          <p className="text-sm font-semibold text-blue-400">
            LPUIANS Administration
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Edit Note
          </h1>

          <p className="mt-3 text-slate-400">
            Update this note and its study resources.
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
          {/* Note Order */}
          <div>
            <label
              htmlFor="order"
              className="block text-sm font-semibold text-slate-300"
            >
              Note Order
            </label>

            <input
              id="order"
              type="number"
              min="1"
              required
              value={order}
              onChange={(event) =>
                setOrder(event.target.value)
              }
              className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500"
            />
          </div>

          {/* Note Title */}
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-semibold text-slate-300"
            >
              Note Title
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
              rows={3}
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500"
            />
          </div>

          {/* Content */}
          <div>
            <label
              htmlFor="content"
              className="block text-sm font-semibold text-slate-300"
            >
              Note Content
              <span className="ml-2 font-normal text-slate-500">
                Optional
              </span>
            </label>

            <textarea
              id="content"
              rows={12}
              value={content}
              onChange={(event) =>
                setContent(event.target.value)
              }
              className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500"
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
              placeholder="https://example.com/notes.pdf"
              className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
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
              href={`/admin/content/${subjectId}/units/${unitId}/notes`}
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