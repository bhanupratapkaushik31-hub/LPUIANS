"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquare, Trash2, RefreshCw, AlertCircle, Star } from "lucide-react";

type Feedback = {
  id: string;
  message: string;
  category: string;
  rating: number;
  createdAt: string;
  user: {
    fullName: string;
    registrationNumber: string;
  } | null;
};

type FeedbackManagerProps = {
  initialFeedback: Feedback[];
};

export default function FeedbackManager({ initialFeedback }: FeedbackManagerProps) {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>(initialFeedback);
  const [ratingFilter, setRatingFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Filtering
  const filteredFeedbacks = feedbacks.filter((item) => {
    const matchesRating = ratingFilter === "all" || item.rating === Number(ratingFilter);
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
    return matchesRating && matchesCategory;
  });

  // Calculate metrics
  const totalCount = feedbacks.length;
  const averageRating =
    totalCount > 0
      ? (feedbacks.reduce((acc, curr) => acc + curr.rating, 0) / totalCount).toFixed(1)
      : "0.0";

  // Star rating distribution
  const ratingDistribution = [5, 4, 3, 2, 1].map((stars) => {
    const count = feedbacks.filter((f) => f.rating === stars).length;
    const percentage = totalCount > 0 ? (count / totalCount) * 100 : 0;
    return { stars, count, percentage };
  });

  // Delete feedback
  const handleDeleteFeedback = async (id: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this feedback log permanently?");
    if (!confirmed) return;

    try {
      setIsDeleting(id);
      setError("");

      const response = await fetch("/api/admin/feedback", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to delete feedback entry.");
      }

      setFeedbacks((prev) => prev.filter((item) => item.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred while deleting feedback.");
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      {/* Back Button */}
      <Link
        href="/admin"
        className="text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300 flex items-center gap-1.5"
      >
        ← Back to Admin Dashboard
      </Link>

      {/* Header */}
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/5 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-400">LPUIANS Administration</p>
          <h1 className="mt-2 text-4xl font-black text-white">User Feedback</h1>
          <p className="mt-2 text-slate-400 text-xs leading-relaxed">
            Review general ratings, suggestions, and feature feedback submitted by students.
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <MessageSquare className="h-5 w-5" />
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-xs font-bold text-red-400">
          ✕ {error}
        </div>
      )}

      {/* Statistics Panel */}
      {totalCount > 0 && (
        <div className="mt-8 grid gap-6 md:grid-cols-12">
          {/* Average Score */}
          <div className="rounded-2xl border border-white/10 bg-[#0B1220]/60 p-6 shadow-xl md:col-span-4 flex flex-col justify-center items-center text-center">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Average Rating</h4>
            <p className="text-6xl font-black text-white mt-3">{averageRating}</p>
            <div className="flex items-center gap-1 mt-3">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`h-4 w-4 ${
                    s <= Math.round(Number(averageRating))
                      ? "fill-amber-400 text-amber-400"
                      : "text-white/10"
                  }`}
                />
              ))}
            </div>
            <p className="text-[10px] text-slate-500 font-bold uppercase mt-2 tracking-wider">Based on {totalCount} submissions</p>
          </div>

          {/* Rating distribution */}
          <div className="rounded-2xl border border-white/10 bg-[#0B1220]/60 p-6 shadow-xl md:col-span-8 space-y-3">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-4">Rating Distribution</h4>
            {ratingDistribution.map((dist) => (
              <div key={dist.stars} className="flex items-center gap-3 text-xs font-bold">
                <span className="w-12 text-slate-400 flex items-center gap-1 shrink-0">
                  {dist.stars} <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                </span>
                <div className="flex-1 h-2 bg-slate-950 border border-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full"
                    style={{ width: `${dist.percentage}%` }}
                  />
                </div>
                <span className="w-8 text-right text-slate-500">{dist.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0B1220]/60 p-5 shadow-xl sm:flex-row sm:items-center">
        <div className="flex-1">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Filters</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-slate-900/60 px-4 py-2.5 text-xs font-bold text-slate-300 outline-none transition focus:border-blue-500/60 cursor-pointer"
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-slate-900/60 px-4 py-2.5 text-xs font-bold text-slate-300 outline-none transition focus:border-blue-500/60 cursor-pointer"
          >
            <option value="all">All Categories</option>
            <option value="General">General</option>
            <option value="UI / Design">UI / Design</option>
            <option value="Learning Content">Learning Content</option>
            <option value="Feature Request">Feature Request</option>
            <option value="User Experience">User Experience</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      {/* Feedbacks List */}
      <div className="mt-8 space-y-4">
        {filteredFeedbacks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center bg-white/[0.01]">
            <AlertCircle className="mx-auto h-12 w-12 text-slate-600" />
            <h3 className="mt-4 text-base font-bold text-white">No feedback records</h3>
            <p className="mt-2 text-xs text-slate-500 max-w-xs mx-auto">
              No matching feedbacks were found in the database.
            </p>
          </div>
        ) : (
          filteredFeedbacks.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-white/10 bg-[#0B1220]/50 p-6 shadow-xl transition flex flex-col justify-between"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                {/* Content */}
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-white/5 border border-white/10 px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {item.category}
                    </span>

                    {/* Stars */}
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${
                            s <= item.rating ? "fill-amber-400 text-amber-400" : "text-white/10"
                          }`}
                        />
                      ))}
                    </div>

                    <span className="text-[10px] text-slate-500 font-bold">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{item.message}</p>

                  <div className="flex items-center gap-1.5 pt-2 text-[10px] font-bold text-slate-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span>Submitted By:</span>
                    <span className="text-slate-300">
                      {item.user
                        ? `${item.user.fullName} (${item.user.registrationNumber})`
                        : "Anonymous Student"}
                    </span>
                  </div>
                </div>

                {/* Action button */}
                <div className="flex justify-end pt-4 border-t border-white/5 md:border-t-0 md:pt-0">
                  <button
                    onClick={() => handleDeleteFeedback(item.id)}
                    disabled={isDeleting === item.id}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition cursor-pointer disabled:opacity-50"
                    title="Delete Feedback"
                  >
                    {isDeleting === item.id ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
