"use client";

import Link from "next/link";
import {
  FormEvent,
  use,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";

type EditTopicPageProps = {
  params: Promise<{
    subjectId: string;
    unitId: string;
    topicId: string;
  }>;
};

type TopicData = {
  id: string;
  title: string;
  content: string | null;
  order: number;
};

export default function EditTopicPage({
  params,
}: EditTopicPageProps) {
  const { subjectId, unitId, topicId } = use(params);

  const router = useRouter();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [order, setOrder] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  // Load existing topic data
  useEffect(() => {
    async function loadTopic() {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(
          `/api/admin/subjects/${subjectId}/units/${unitId}/topics/${topicId}`
        );

        const data = await response.json();

        if (!response.ok) {
          setError(
            data.error || "Failed to load topic."
          );
          return;
        }

        const topic: TopicData = data.topic;

        setTitle(topic.title);
        setContent(topic.content || "");
        setOrder(String(topic.order));
      } catch (error) {
        console.error("Load topic error:", error);

        setError(
          "Something went wrong while loading the topic."
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadTopic();
  }, [subjectId, unitId, topicId]);

  // Update topic
  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      setIsSaving(true);
      setError("");

      const response = await fetch(
        `/api/admin/subjects/${subjectId}/units/${unitId}/topics/${topicId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title,
            content,
            order: Number(order),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error || "Failed to update topic."
        );
        return;
      }

      router.push(
        `/admin/content/${subjectId}/units/${unitId}/topics`
      );

      router.refresh();
    } catch (error) {
      console.error("Update topic error:", error);

      setError(
        "Something went wrong while updating the topic."
      );
    } finally {
      setIsSaving(false);
    }
  }

  // Loading screen
  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <p className="text-slate-400">
          Loading topic...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-3xl">
        {/* Back Button */}
        <Link
          href={`/admin/content/${subjectId}/units/${unitId}/topics`}
          className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
        >
          ← Back to Topics
        </Link>

        {/* Header */}
        <div className="mt-8">
          <p className="text-sm font-semibold text-blue-400">
            LPUIANS Administration
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Edit Topic
          </h1>

          <p className="mt-3 text-slate-400">
            Update the topic title, content and display order.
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
          {/* Topic Order */}
          <div>
            <label
              htmlFor="order"
              className="block text-sm font-semibold text-slate-300"
            >
              Topic Order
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

            <p className="mt-2 text-xs text-slate-500">
              This controls the order in which the topic appears.
            </p>
          </div>

          {/* Topic Title */}
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-semibold text-slate-300"
            >
              Topic Title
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

          {/* Topic Content */}
          <div>
            <label
              htmlFor="content"
              className="block text-sm font-semibold text-slate-300"
            >
              Topic Content
              <span className="ml-2 font-normal text-slate-500">
                Optional
              </span>
            </label>

            <textarea
              id="content"
              rows={14}
              value={content}
              onChange={(event) =>
                setContent(event.target.value)
              }
              className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500"
            />

            <p className="mt-2 text-xs text-slate-500">
              Add the detailed study content for this topic.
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
              href={`/admin/content/${subjectId}/units/${unitId}/topics`}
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