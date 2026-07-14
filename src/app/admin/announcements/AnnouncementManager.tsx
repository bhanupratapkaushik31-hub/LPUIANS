"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Announcement = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
};

type AnnouncementManagerProps = {
  initialAnnouncements: Announcement[];
};

export default function AnnouncementManager({
  initialAnnouncements,
}: AnnouncementManagerProps) {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError("Please fill out both the title and content fields.");
      return;
    }

    try {
      setIsLoading(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          content,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to publish notice.");
        return;
      }

      setSuccess("Announcement published successfully!");
      setTitle("");
      setContent("");
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please check your network connection.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this announcement? This action cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      const response = await fetch(`/api/admin/announcements/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to delete notice.");
        return;
      }

      setSuccess("Announcement deleted successfully.");
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("Failed to connect to the server.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      {/* Back Navigation */}
      <Link
        href="/admin"
        className="text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300"
      >
        ← Back to Admin Dashboard
      </Link>

      <div className="mt-8">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-400">Administration Panel</p>
        <h1 className="text-4xl font-black mt-2 text-white">Manage Announcements</h1>
        <p className="text-slate-400 text-xs mt-2">
          Create, view, and delete announcements displayed to all registered students.
        </p>
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-3">
        {/* Create Form */}
        <form
          onSubmit={handlePublish}
          className="md:col-span-1 rounded-2xl border border-white/10 bg-[#0B1220]/60 p-6 shadow-xl flex flex-col gap-5 h-fit"
        >
          <h3 className="text-base font-bold text-white">Publish Notice</h3>

          <div>
            <label className="text-[10px] uppercase font-bold text-slate-500">Notice Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Mid-Term Date Sheets"
              className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900/60 px-4 py-3 text-xs text-white outline-none focus:border-blue-500/60 transition placeholder:text-slate-600"
            />
          </div>

          <div>
            <label className="text-[10px] uppercase font-bold text-slate-500">Content / Message</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write notice details..."
              rows={5}
              className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900/60 px-4 py-3 text-xs text-white outline-none focus:border-blue-500/60 transition resize-none placeholder:text-slate-600"
            />
          </div>

          {error && <p className="text-[10px] font-bold text-red-400">⚠️ {error}</p>}
          {success && <p className="text-[10px] font-bold text-green-400">✓ {success}</p>}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-blue-600 py-3 text-xs font-bold text-white transition hover:bg-blue-500 disabled:opacity-50 cursor-pointer shadow-lg shadow-blue-900/30"
          >
            {isLoading ? "Publishing..." : "Publish Notice"}
          </button>
        </form>

        {/* Announcements List */}
        <section className="md:col-span-2 space-y-5">
          <h3 className="text-base font-bold text-white">
            Published Notices ({initialAnnouncements.length})
          </h3>

          {initialAnnouncements.length > 0 ? (
            <div className="space-y-4">
              {initialAnnouncements.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-[#0B1220]/50 p-6 shadow-xl flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h4 className="text-base font-bold text-white truncate">{item.title}</h4>
                      <p className="text-[10px] text-slate-500 mt-1 font-bold uppercase tracking-wider">
                        Posted on:{" "}
                        {new Date(item.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-[10px] font-bold text-red-400 transition hover:bg-red-500/20 cursor-pointer shrink-0"
                    >
                      Delete
                    </button>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-slate-400 whitespace-pre-wrap">
                    {item.content}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center bg-white/[0.01]">
              <span className="text-3xl">📢</span>
              <h4 className="text-sm font-bold mt-4 text-white">No active announcements</h4>
              <p className="text-xs text-slate-500 mt-1">Use the panel on the left to publish a new notice.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
