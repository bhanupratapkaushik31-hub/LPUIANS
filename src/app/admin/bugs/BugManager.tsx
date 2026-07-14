"use client";

import { useState } from "react";
import Link from "next/link";
import { Bug, Trash2, ArrowLeft, RefreshCw, AlertCircle, FileText, CheckCircle } from "lucide-react";

type BugReport = {
  id: string;
  title: string;
  description: string;
  category: string;
  pagePath: string;
  stepsToReproduce: string | null;
  status: string;
  createdAt: string;
  user: {
    fullName: string;
    registrationNumber: string;
  } | null;
};

type BugManagerProps = {
  initialBugs: BugReport[];
};

export default function BugManager({ initialBugs }: BugManagerProps) {
  const [bugs, setBugs] = useState<BugReport[]>(initialBugs);
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Filter logic
  const filteredBugs = bugs.filter((bug) => {
    const matchesStatus = statusFilter === "all" || bug.status === statusFilter;
    const matchesCategory = categoryFilter === "all" || bug.category === categoryFilter;
    return matchesStatus && matchesCategory;
  });

  // Update bug status
  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      setIsUpdating(id);
      setError("");

      const response = await fetch("/api/admin/bugs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to update bug report status.");
      }

      setBugs((prev) =>
        prev.map((bug) => (bug.id === id ? { ...bug, status: newStatus } : bug))
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred while updating status.");
    } finally {
      setIsUpdating(null);
    }
  };

  // Delete bug report
  const handleDeleteBug = async (id: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this bug report permanently?");
    if (!confirmed) return;

    try {
      setIsUpdating(id);
      setError("");

      const response = await fetch("/api/admin/bugs", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to delete bug report.");
      }

      setBugs((prev) => prev.filter((bug) => bug.id !== id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred while deleting bug report.");
    } finally {
      setIsUpdating(null);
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
          <h1 className="mt-2 text-4xl font-black text-white">Bug Reports</h1>
          <p className="mt-2 text-slate-400 text-xs leading-relaxed">
            Monitor and resolve student-submitted platform bugs and issue reports.
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
          <Bug className="h-5 w-5" />
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-xs font-bold text-red-400">
          ✕ {error}
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0B1220]/60 p-5 shadow-xl sm:flex-row sm:items-center">
        <div className="flex-1">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Filters</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-slate-900/60 px-4 py-2.5 text-xs font-bold text-slate-300 outline-none transition focus:border-blue-500/60 cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="New">New</option>
            <option value="Reviewing">Reviewing</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-slate-900/60 px-4 py-2.5 text-xs font-bold text-slate-300 outline-none transition focus:border-blue-500/60 cursor-pointer"
          >
            <option value="all">All Categories</option>
            <option value="Login / Account">Login / Account</option>
            <option value="Dashboard">Dashboard</option>
            <option value="Subjects / Content">Subjects / Content</option>
            <option value="Notes">Notes</option>
            <option value="MCQs">MCQs</option>
            <option value="PYQs">PYQs</option>
            <option value="Progress / Gamification">Progress / Gamification</option>
            <option value="Admin">Admin</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      {/* Bug Reports List */}
      <div className="mt-8 space-y-4">
        {filteredBugs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center bg-white/[0.01]">
            <AlertCircle className="mx-auto h-12 w-12 text-slate-600" />
            <h3 className="mt-4 text-base font-bold text-white">No bug reports found</h3>
            <p className="mt-2 text-xs text-slate-500 max-w-xs mx-auto">
              No matching bug reports were logged in the database for the selected filters.
            </p>
          </div>
        ) : (
          filteredBugs.map((bug) => (
            <article
              key={bug.id}
              className={`rounded-2xl border p-6 shadow-xl transition flex flex-col justify-between ${
                bug.status === "Resolved"
                  ? "border-green-500/25 bg-green-500/[0.03]"
                  : bug.status === "Closed"
                  ? "border-white/5 opacity-60"
                  : "border-white/10 bg-[#0B1220]/50"
              }`}
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                {/* Content */}
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-white/5 border border-white/10 px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {bug.category}
                    </span>
                    <span className={`rounded-full px-3 py-1 text-[10px] font-bold border uppercase tracking-wider ${
                      bug.status === "New"
                        ? "bg-red-500/10 text-red-400 border-red-500/20"
                        : bug.status === "Reviewing"
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                        : bug.status === "In Progress"
                        ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                        : bug.status === "Resolved"
                        ? "bg-green-500/10 text-green-400 border-green-500/20"
                        : "bg-white/5 text-slate-400 border-white/10"
                    }`}>
                      {bug.status}
                    </span>
                    <span className="text-[10px] text-slate-500 font-bold">
                      {new Date(bug.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white">{bug.title}</h3>

                  <p className="text-xs text-slate-400 leading-relaxed">{bug.description}</p>

                  {bug.stepsToReproduce && (
                    <div className="rounded-xl border border-white/5 bg-slate-950/50 p-4">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Steps to Reproduce</p>
                      <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-line font-mono">{bug.stepsToReproduce}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-[10px] font-bold text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5" />
                      <span>Page Path:</span>
                      <code className="rounded bg-white/5 border border-white/5 px-1.5 py-0.5 text-[10px] text-blue-400 font-mono">{bug.pagePath}</code>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle className="h-3.5 w-3.5" />
                      <span>Reported By:</span>
                      <span className="text-slate-300">
                        {bug.user
                          ? `${bug.user.fullName} (${bug.user.registrationNumber})`
                          : "Anonymous Student"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 border-t border-white/5 pt-4 md:border-t-0 md:pt-0 md:flex-col md:items-end">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 md:text-right">
                      Update Status
                    </label>
                    <select
                      value={bug.status}
                      disabled={isUpdating === bug.id}
                      onChange={(e) => handleStatusChange(bug.id, e.target.value)}
                      className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-xs font-bold text-slate-300 outline-none transition focus:border-blue-500/60 cursor-pointer"
                    >
                      <option value="New">New</option>
                      <option value="Reviewing">Reviewing</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>

                  <button
                    onClick={() => handleDeleteBug(bug.id)}
                    disabled={isUpdating === bug.id}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition cursor-pointer disabled:opacity-50"
                    title="Delete Report"
                  >
                    {isUpdating === bug.id ? (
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
