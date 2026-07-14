"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Semester = {
  id: string;
  number: number;
  title: string;
  subjects: {
    units: {
      topics: { id: string }[];
      notes: { id: string }[];
      mcqs: { id: string }[];
      pyqs: { id: string }[];
    }[];
  }[];
};

type UserAchievement = {
  achievementId: string;
};

type User = {
  fullName: string;
  registrationNumber: string;
  section: string;
  admissionYear: number;
  mobileNumber: string;
  role: string;
  xpPoints: number;
  streakCount: number;
  achievements: UserAchievement[];
};

type ProfileClientContentProps = {
  user: User;
  semesters: Semester[];
  completedResources: number;
  totalResources: number;
  remainingResources: number;
  overallProgress: number;
  isOverallComplete: boolean;
  memberSince: string;
  completedTopics: number;
  totalTopics: number;
  completedNotes: number;
  totalNotes: number;
  completedMcqs: number;
  totalMcqs: number;
  completedPyqs: number;
  totalPyqs: number;
  unlockedAchievements: Set<string>;
  achievementsList: typeof import("@/lib/gamification").ACHIEVEMENTS;
};

export default function ProfileClientContent({
  user,
  semesters,
  completedResources,
  totalResources,
  remainingResources,
  overallProgress,
  isOverallComplete,
  memberSince,
  completedTopics,
  totalTopics,
  completedNotes,
  totalNotes,
  completedMcqs,
  totalMcqs,
  completedPyqs,
  totalPyqs,
  unlockedAchievements,
  achievementsList,
}: ProfileClientContentProps) {
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [section, setSection] = useState(user.section);
  const [admissionYear, setAdmissionYear] = useState(String(user.admissionYear));
  const [mobileNumber, setMobileNumber] = useState(user.mobileNumber);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const userInitial = user.fullName.trim().charAt(0).toUpperCase() || "U";

  async function handleSave() {
    try {
      setIsLoading(true);
      setError("");
      setSuccess("");

      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          section,
          admissionYear,
          mobileNumber,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to save profile details.");
        return;
      }

      setSuccess("Your profile details have been updated successfully!");
      setIsEditing(false);
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please check your internet connection.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-400">My Account</p>
          <h1 className="mt-2 text-4xl font-bold">Student Profile</h1>
          <p className="mt-3 text-slate-400 text-sm">
            View your account information, achievements milestones, and active learning statistics.
          </p>
        </div>
        <button
          onClick={() => {
            if (isEditing) {
              setSection(user.section);
              setAdmissionYear(String(user.admissionYear));
              setMobileNumber(user.mobileNumber);
              setError("");
            }
            setIsEditing(!isEditing);
          }}
          className="w-fit shrink-0 rounded-xl border border-blue-500/30 bg-blue-500/10 px-5 py-3 text-sm font-semibold text-blue-400 transition hover:bg-blue-500/20"
        >
          {isEditing ? "Cancel" : "Edit Profile Details"}
        </button>
      </div>

      {/* Profile Hero card */}
      <section className="mt-10 overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-600/15 via-slate-900/50 to-transparent p-7 sm:p-10 glass-panel">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            {/* Avatar */}
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border border-blue-400/20 bg-blue-600 text-4xl font-bold text-white shadow-lg shadow-blue-600/20">
              {userInitial}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
                  {user.role === "ADMIN" ? "Administrator" : "Student"}
                </span>

                {isOverallComplete && (
                  <span className="rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-400">
                    Learning Complete ✓
                  </span>
                )}
              </div>

              <h2 className="mt-4 text-3xl font-bold sm:text-4xl">{user.fullName}</h2>

              <p className="mt-2 text-slate-400">Registration No. {user.registrationNumber}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 glass-panel">
                  Section {user.section}
                </span>

                <span className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 glass-panel">
                  Batch {user.admissionYear}
                </span>
              </div>
            </div>
          </div>

          {/* Overall Progress */}
          <div className="shrink-0 rounded-2xl border border-white/10 p-6 glass-panel">
            <p className="text-sm text-slate-400">Overall Progress</p>
            <p className={`mt-2 text-5xl font-bold ${isOverallComplete ? "text-green-400" : "text-blue-400"}`}>
              {overallProgress}%
            </p>
            <p className="mt-2 text-xs text-slate-500">
              {completedResources} of {totalResources} resources
            </p>
          </div>
        </div>
      </section>

      {/* Editing Panel (displays if editing state is active) */}
      {isEditing && (
        <section className="mt-8 rounded-3xl border border-blue-500/30 bg-slate-900/40 p-6 sm:p-8 glass-panel">
          <h3 className="text-xl font-bold">Edit Profile Details</h3>
          <p className="text-xs text-slate-400 mt-1">Modify your non-sensitive account metadata securely.</p>

          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-slate-400">Academic Section</label>
              <input
                type="text"
                value={section}
                onChange={(e) => setSection(e.target.value.toUpperCase())}
                placeholder="e.g. K20CS"
                maxLength={15}
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400">Admission Year</label>
              <input
                type="number"
                value={admissionYear}
                onChange={(e) => setAdmissionYear(e.target.value)}
                placeholder="e.g. 2022"
                min={2000}
                max={2030}
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400">Mobile Number</label>
              <input
                type="text"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="e.g. 9876543210"
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {error && <p className="mt-4 text-sm font-semibold text-red-400">⚠️ {error}</p>}

          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() => {
                setSection(user.section);
                setAdmissionYear(String(user.admissionYear));
                setMobileNumber(user.mobileNumber);
                setIsEditing(false);
                setError("");
              }}
              className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-400 transition hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
            >
              {isLoading ? "Saving..." : "Save Details"}
            </button>
          </div>
        </section>
      )}

      {success && (
        <div className="mt-6 rounded-2xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400 font-semibold">
          🎉 {success}
        </div>
      )}

      {/* Badges and Milestones Section */}
      <section className="mt-10">
        <div>
          <p className="text-sm font-semibold text-indigo-400">Milestones</p>
          <h2 className="text-2xl font-bold mt-1">Badges & Achievements</h2>
          <p className="text-slate-400 text-sm mt-2">
            Unlock achievements by completing topics, notes, PYQs, and maintaining daily study streaks.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Object.values(achievementsList).map((achievement) => {
            const isUnlocked = unlockedAchievements.has(achievement.id);
            return (
              <div
                key={achievement.id}
                className={`rounded-2xl border p-5 transition relative overflow-hidden flex flex-col justify-between ${
                  isUnlocked
                    ? "border-indigo-500/30 bg-indigo-500/[0.03] glass-panel-interactive"
                    : "border-white/5 bg-slate-950/30 opacity-60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{achievement.icon}</span>
                    {isUnlocked ? (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-green-400 border border-green-500/30 bg-green-500/10 px-2 py-0.5 rounded-full">
                        Unlocked
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 border border-white/5 bg-white/5 px-2 py-0.5 rounded-full">
                        Locked
                      </span>
                    )}
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-200">{achievement.title}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-400">{achievement.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] font-semibold">
                  <span className="text-slate-500">Reward</span>
                  <span className="text-indigo-400">+{achievement.bonusXP} XP</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Learning Progress Overview */}
      <section className="mt-10 rounded-3xl border border-white/10 p-6 sm:p-8 glass-panel">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-400">Learning Progress</p>
            <h2 className="mt-2 text-2xl font-bold">Your Complete Study Progress</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
              Progress includes completed topics, notes, attempted MCQs and completed previous year questions.
            </p>
          </div>
          <p className={`text-5xl font-bold ${isOverallComplete ? "text-green-400" : "text-blue-400"}`}>
            {overallProgress}%
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mt-8">
          <div className="mb-3 flex items-center justify-between gap-4">
            <p className="text-sm font-medium text-slate-300">Overall Resource Progress</p>
            <p className={`text-sm font-semibold ${isOverallComplete ? "text-green-400" : "text-blue-400"}`}>
              {completedResources} / {totalResources}
            </p>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOverallComplete ? "bg-green-500" : "bg-blue-500"
              }`}
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>

        {/* Overall Statistics */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 p-5 glass-panel">
            <p className="text-sm text-slate-500">Total Resources</p>
            <p className="mt-2 text-3xl font-bold">{totalResources}</p>
          </div>
          <div className="rounded-2xl border border-green-500/10 bg-green-500/[0.04] p-5 glass-panel">
            <p className="text-sm text-slate-500">Completed</p>
            <p className="mt-2 text-3xl font-bold text-green-400">{completedResources}</p>
          </div>
          <div className="rounded-2xl border border-blue-500/10 bg-blue-500/[0.04] p-5 glass-panel">
            <p className="text-sm text-slate-500">Remaining</p>
            <p className="mt-2 text-3xl font-bold text-blue-400">{remainingResources}</p>
          </div>
        </div>
      </section>

      {/* Resource Breakdown */}
      <section className="mt-10">
        <div>
          <p className="text-sm font-semibold text-blue-400">Progress Breakdown</p>
          <h2 className="mt-2 text-2xl font-bold">Learning Activity</h2>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Topics", icon: "📚", completed: completedTopics, total: totalTopics },
            { title: "Notes", icon: "📝", completed: completedNotes, total: totalNotes },
            { title: "MCQs", icon: "✅", completed: completedMcqs, total: totalMcqs },
            { title: "PYQs", icon: "📄", completed: completedPyqs, total: totalPyqs },
          ].map((resource) => {
            const resProgress = resource.total > 0 ? Math.round((resource.completed / resource.total) * 100) : 0;
            const resComplete = resource.total > 0 && resProgress === 100;
            return (
              <div
                key={resource.title}
                className={`rounded-2xl border p-6 ${
                  resComplete ? "border-green-500/20 bg-green-500/[0.04] glass-panel" : "border-white/10 glass-panel"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${
                      resComplete ? "bg-green-500/10 text-green-400" : "bg-blue-600/10 text-blue-400"
                    }`}
                  >
                    {resComplete ? "✓" : resource.icon}
                  </div>
                  <span className={`text-sm font-bold ${resComplete ? "text-green-400" : "text-blue-400"}`}>
                    {resProgress}%
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold">{resource.title}</h3>
                <p className="mt-2 text-sm text-slate-500">
                  {resource.completed} of {resource.total} completed
                </p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full ${resComplete ? "bg-green-500" : "bg-blue-500"}`}
                    style={{ width: `${resProgress}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Semester wise list */}
      <section className="mt-12">
        <div>
          <p className="text-sm font-semibold text-blue-400">Academic Progress</p>
          <h2 className="mt-2 text-2xl font-bold">Semester-wise Progress</h2>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {semesters.map((semester) => {
            return (
              <Link
                key={semester.id}
                href={`/semester/${semester.number}`}
                className="group rounded-2xl border border-white/10 p-6 transition glass-panel-interactive hover:border-blue-500/50 hover:bg-white/[0.03]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-blue-400">Semester {semester.number}</p>
                    <h3 className="mt-2 text-xl font-bold transition group-hover:text-blue-400">{semester.title}</h3>
                  </div>
                </div>
                <p className="mt-5 text-sm font-semibold text-blue-400">View Semester →</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Account Info Cards */}
      <section className="mt-12">
        <div>
          <p className="text-sm font-semibold text-blue-400">Account Details</p>
          <h2 className="mt-2 text-2xl font-bold">Your Information</h2>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: "👤", label: "Full Name", value: user.fullName },
            { icon: "🎓", label: "Registration Number", value: user.registrationNumber },
            { icon: "👥", label: "Section", value: user.section },
            { icon: "📅", label: "Admission Year", value: String(user.admissionYear) },
            { icon: "🔥", label: "Daily Study Streak", value: `${user.streakCount} Days` },
            { icon: "✨", label: "Earned XP Points", value: `${user.xpPoints} XP` },
            { icon: "📱", label: "Mobile Number", value: user.mobileNumber },
            { icon: "🛡️", label: "Account Role", value: user.role === "ADMIN" ? "Administrator" : "Student" },
            { icon: "📅", label: "Member Since", value: memberSince },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-6 glass-panel-interactive">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-xl">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <p className="mt-2 break-words font-semibold text-slate-200">{item.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Account Security */}
      <section className="mt-12 rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-600/10 via-white/[0.03] to-transparent p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-400">Account Security</p>
            <h2 className="mt-2 text-xl font-bold">Keep your account secure</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
              Use a strong password and never share your login credentials with anyone.
            </p>
          </div>
          <Link
            href="/profile/change-password"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            Change Password →
          </Link>
        </div>
      </section>

      <div className="mt-8">
        <Link href="/dashboard" className="text-sm font-semibold text-blue-400 transition hover:text-blue-300">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
