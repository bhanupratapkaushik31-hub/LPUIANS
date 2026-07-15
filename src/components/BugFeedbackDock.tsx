"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Bug, MessageSquare, Star, X, CheckCircle, Loader2 } from "lucide-react";

export default function BugFeedbackDock() {
  const pathname = usePathname();

  // Modal open states
  const [isBugOpen, setIsBugOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  // Form states - Bug
  const [bugTitle, setBugTitle] = useState("");
  const [bugCategory, setBugCategory] = useState("Other");
  const [bugSteps, setBugSteps] = useState("");
  const [bugDesc, setBugDesc] = useState("");
  const [isBugSubmitting, setIsBugSubmitting] = useState(false);
  const [bugSubmitSuccess, setBugSubmitSuccess] = useState(false);
  const [bugSubmitError, setBugSubmitError] = useState("");

  // Form states - Feedback
  const [feedMsg, setFeedMsg] = useState("");
  const [feedCategory, setFeedCategory] = useState("General");
  const [feedRating, setFeedRating] = useState(5);
  const [isFeedSubmitting, setIsFeedSubmitting] = useState(false);
  const [feedSubmitSuccess, setFeedSubmitSuccess] = useState(false);
  const [feedSubmitError, setFeedSubmitError] = useState("");

  // Close modals and reset forms
  const closeBugModal = () => {
    setIsBugOpen(false);
    setBugTitle("");
    setBugCategory("Other");
    setBugSteps("");
    setBugDesc("");
    setBugSubmitSuccess(false);
    setBugSubmitError("");
  };

  const closeFeedModal = () => {
    setIsFeedbackOpen(false);
    setFeedMsg("");
    setFeedCategory("General");
    setFeedRating(5);
    setFeedSubmitSuccess(false);
    setFeedSubmitError("");
  };

  // Submit Bug
  const handleBugSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bugTitle.trim() || !bugDesc.trim() || !bugCategory) {
      setBugSubmitError("Title, Description, and Category are required.");
      return;
    }

    try {
      setIsBugSubmitting(true);
      setBugSubmitError("");

      const response = await fetch("/api/bugs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: bugTitle,
          description: bugDesc,
          category: bugCategory,
          stepsToReproduce: bugSteps,
          pagePath: pathname || "/",
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to submit bug report.");
      }

      setBugSubmitSuccess(true);
    } catch (err: unknown) {
      setBugSubmitError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsBugSubmitting(false);
    }
  };

  // Submit Feedback
  const handleFeedSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedMsg.trim() || !feedCategory) {
      setFeedSubmitError("Message and Category are required.");
      return;
    }

    try {
      setIsFeedSubmitting(true);
      setFeedSubmitError("");

      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: feedMsg,
          category: feedCategory,
          rating: feedRating,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to submit feedback.");
      }

      setFeedSubmitSuccess(true);
    } catch (err: unknown) {
      setFeedSubmitError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsFeedSubmitting(false);
    }
  };

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (isBugOpen || isFeedbackOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isBugOpen, isFeedbackOpen]);

  // Handle custom window events to trigger modals from links/buttons
  useEffect(() => {
    const handleOpenBug = () => setIsBugOpen(true);
    const handleOpenFeed = () => setIsFeedbackOpen(true);

    window.addEventListener("open-bug-report", handleOpenBug);
    window.addEventListener("open-feedback", handleOpenFeed);

    return () => {
      window.removeEventListener("open-bug-report", handleOpenBug);
      window.removeEventListener("open-feedback", handleOpenFeed);
    };
  }, []);

  return (
    <>
      {/* Floating Dock */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/90 p-1.5 shadow-xl backdrop-blur-md transition-all hover:border-white/20 md:gap-3">
        {/* Bug Report Button */}
        <button
          onClick={() => setIsBugOpen(true)}
          className="group relative flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-slate-300 transition hover:bg-red-500/20 hover:text-red-400 cursor-pointer shadow-sm"
          aria-label="Report a Bug"
        >
          <Bug className="h-5 w-5" />
          <span className="absolute -top-10 left-1/2 -translate-x-1/2 scale-0 rounded bg-slate-950 border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-white transition-all group-hover:scale-100 whitespace-nowrap shadow-md">
            Report a Bug
          </span>
        </button>

        {/* Separator */}
        <div className="h-5 w-[1px] bg-white/10" />

        {/* Feedback Button */}
        <button
          onClick={() => setIsFeedbackOpen(true)}
          className="group relative flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-slate-300 transition hover:bg-blue-500/20 hover:text-blue-400 cursor-pointer shadow-sm"
          aria-label="Send Feedback"
        >
          <MessageSquare className="h-5 w-5" />
          <span className="absolute -top-10 left-1/2 -translate-x-1/2 scale-0 rounded bg-slate-950 border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-white transition-all group-hover:scale-100 whitespace-nowrap shadow-md">
            Send Feedback
          </span>
        </button>
      </div>

      {/* Bug Modal */}
      {isBugOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-slate-950/95 p-6 shadow-2xl transition-all sm:p-8 animate-in fade-in zoom-in-95 duration-200 text-white">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/10 text-red-400 border border-red-500/20">
                  <Bug className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-white">Report a Bug</h3>
              </div>
              <button
                onClick={closeBugModal}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {bugSubmitSuccess ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                  <CheckCircle className="h-8 w-8" />
                </div>
                <h4 className="mt-4 text-lg font-bold text-white">Report Submitted!</h4>
                <p className="mt-2 text-xs text-slate-400 max-w-xs leading-relaxed">
                  Thank you for helping us improve LPUIANS. Our team will review this issue shortly.
                </p>
                <button
                  onClick={closeBugModal}
                  className="mt-6 rounded-xl bg-blue-600 px-6 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-blue-500 transition cursor-pointer shadow-md"
                >
                  Close Window
                </button>
              </div>
            ) : (
              <form onSubmit={handleBugSubmit} className="mt-4 space-y-4">
                {bugSubmitError && (
                  <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-xs font-semibold text-red-400">
                    ✕ {bugSubmitError}
                  </div>
                )}

                <div>
                  <label htmlFor="bug-title" className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Title
                  </label>
                  <input
                    id="bug-title"
                    type="text"
                    required
                    disabled={isBugSubmitting}
                    placeholder="Brief summary of the issue..."
                    value={bugTitle}
                    onChange={(e) => setBugTitle(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/45 px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-inner"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="bug-category" className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                      Category
                    </label>
                    <select
                      id="bug-category"
                      value={bugCategory}
                      onChange={(e) => setBugCategory(e.target.value)}
                      disabled={isBugSubmitting}
                      className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-inner cursor-pointer"
                    >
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
                  <div>
                    <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                      Current Page
                    </label>
                    <input
                      type="text"
                      disabled
                      value={pathname || "/"}
                      className="w-full rounded-xl border border-white/5 bg-slate-950/45 px-3.5 py-2.5 text-xs text-slate-400 cursor-not-allowed overflow-x-auto shadow-inner"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="bug-steps" className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Steps to Reproduce (Optional)
                  </label>
                  <textarea
                    id="bug-steps"
                    rows={2}
                    disabled={isBugSubmitting}
                    placeholder="e.g. 1. Click on login, 2. Enter detail, 3. Crash..."
                    value={bugSteps}
                    onChange={(e) => setBugSteps(e.target.value)}
                    className="w-full resize-none rounded-xl border border-white/10 bg-slate-950/45 px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-inner"
                  />
                </div>

                <div>
                  <label htmlFor="bug-desc" className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Description
                  </label>
                  <textarea
                    id="bug-desc"
                    required
                    rows={3}
                    disabled={isBugSubmitting}
                    placeholder="Detailed explanation of what went wrong..."
                    value={bugDesc}
                    onChange={(e) => setBugDesc(e.target.value)}
                    className="w-full resize-none rounded-xl border border-white/10 bg-slate-950/45 px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-inner"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10 mt-4">
                  <button
                    type="button"
                    onClick={closeBugModal}
                    disabled={isBugSubmitting}
                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isBugSubmitting}
                    className="flex items-center gap-1.5 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-red-500 transition disabled:opacity-50 cursor-pointer shadow-md"
                  >
                    {isBugSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Submit Bug
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {isFeedbackOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-slate-950/95 p-6 shadow-2xl transition-all sm:p-8 animate-in fade-in zoom-in-95 duration-200 text-white">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-white">Send Feedback</h3>
              </div>
              <button
                onClick={closeFeedModal}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {feedSubmitSuccess ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                  <CheckCircle className="h-8 w-8" />
                </div>
                <h4 className="mt-4 text-lg font-bold text-white">Feedback Sent!</h4>
                <p className="mt-2 text-xs text-slate-400 max-w-xs leading-relaxed">
                  We appreciate your feedback! It helps us continuously improve the study experience.
                </p>
                <button
                  onClick={closeFeedModal}
                  className="mt-6 rounded-xl bg-blue-600 px-6 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-blue-500 transition cursor-pointer shadow-md"
                >
                  Close Window
                </button>
              </div>
            ) : (
              <form onSubmit={handleFeedSubmit} className="mt-4 space-y-4">
                {feedSubmitError && (
                  <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-xs font-semibold text-red-400">
                    ✕ {feedSubmitError}
                  </div>
                )}

                {/* Rating Stars */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2 text-center">
                    Rate Your Experience
                  </label>
                  <div className="flex items-center justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFeedRating(star)}
                        disabled={isFeedSubmitting}
                        className="group p-1 cursor-pointer transition transform hover:scale-110 active:scale-95"
                      >
                        <Star
                          className={`h-8 w-8 transition ${
                            star <= feedRating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-600 group-hover:text-amber-200"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="feed-category" className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Feedback Category
                  </label>
                  <select
                    id="feed-category"
                    value={feedCategory}
                    onChange={(e) => setFeedCategory(e.target.value)}
                    disabled={isFeedSubmitting}
                    className="w-full rounded-xl border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-inner cursor-pointer"
                  >
                    <option value="General">General</option>
                    <option value="UI / Design">UI / Design</option>
                    <option value="Learning Content">Learning Content</option>
                    <option value="Feature Request">Feature Request</option>
                    <option value="User Experience">User Experience</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="feed-msg" className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Your Message
                  </label>
                  <textarea
                    id="feed-msg"
                    required
                    rows={4}
                    disabled={isFeedSubmitting}
                    placeholder="Tell us what you think or suggest new features..."
                    value={feedMsg}
                    onChange={(e) => setFeedMsg(e.target.value)}
                    className="w-full resize-none rounded-xl border border-white/10 bg-slate-950/45 px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-inner"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10 mt-4">
                  <button
                    type="button"
                    onClick={closeFeedModal}
                    disabled={isFeedSubmitting}
                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isFeedSubmitting}
                    className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-blue-500 transition disabled:opacity-50 cursor-pointer shadow-md"
                  >
                    {isFeedSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Submit Feedback
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
