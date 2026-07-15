"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { 
  User, 
  Trophy, 
  Users, 
  Calendar, 
  Flame, 
  Sparkles, 
  Smartphone, 
  Shield, 
  Award, 
  CheckCircle2, 
  FileText, 
  BookOpen, 
  Lock, 
  ArrowLeft,
  X,
  CheckCircle
} from "lucide-react";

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
  programCode: string | null;
  role: string;
  xpPoints: number;
  streakCount: number;
  achievements: UserAchievement[];
};

type ElectiveSelection = {
  id: string;
  basketName: string;
  basketCode: string;
  semesterNumber: number;
  subjectCode: string;
  subjectName: string;
  isAutoResolved: boolean;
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
  electiveSelections: ElectiveSelection[];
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
  electiveSelections = [],
}: ProfileClientContentProps) {
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [section, setSection] = useState(user.section);
  const [admissionYear, setAdmissionYear] = useState(String(user.admissionYear));
  const [mobileNumber, setMobileNumber] = useState(user.mobileNumber);
  const [programCode, setProgramCode] = useState(user.programCode || "");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const userInitial = user.fullName.trim().charAt(0).toUpperCase() || "U";

  async function handleSave() {
    if (programCode !== (user.programCode || "")) {
      const confirmChange = window.confirm(
        "WARNING: Changing your academic program will reset all your elective subject selections. You will need to re-select them on the dashboard. Do you want to proceed?"
      );
      if (!confirmChange) {
        return;
      }
    }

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
          programCode,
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
    <div className="mx-auto max-w-6xl text-white">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/5 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-400">My Account</p>
          <h1 className="mt-2 text-4xl font-black text-white">Student Profile</h1>
          <p className="mt-2 text-slate-400 text-xs">
            View your account information, achievements milestones, and active learning statistics.
          </p>
        </div>
        <button
          onClick={() => {
            if (isEditing) {
              setSection(user.section);
              setAdmissionYear(String(user.admissionYear));
              setMobileNumber(user.mobileNumber);
              setProgramCode(user.programCode || "");
              setError("");
            }
            setIsEditing(!isEditing);
          }}
          className="w-fit shrink-0 rounded-xl border border-blue-500/30 bg-blue-500/10 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:bg-blue-500/20 cursor-pointer"
        >
          {isEditing ? "Cancel" : "Edit Profile Details"}
        </button>
      </div>

      {/* Profile Hero card */}
      <section className="mt-10 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-blue-900/10 via-slate-900/40 to-indigo-900/15 p-8 relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-3xl blur opacity-30 group-hover:opacity-40 transition duration-1000" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between relative z-10 h-full">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            {/* Avatar with Neon Ring */}
            <div className="relative group shrink-0">
              <div className="absolute -inset-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 rounded-3xl blur opacity-35 group-hover:opacity-60 transition duration-500" />
              <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-white/10 bg-slate-950 text-4xl font-black text-white shadow-2xl">
                <span className="bg-gradient-to-r from-blue-400 to-indigo-300 bg-clip-text text-transparent">
                  {userInitial}
                </span>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-400">
                  {user.role === "ADMIN" ? "Administrator" : "Student"}
                </span>

                {isOverallComplete && (
                  <span className="rounded-full border border-green-500/30 bg-green-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-green-400 animate-pulse">
                    Learning Complete ✓
                  </span>
                )}
              </div>

              <h2 className="mt-4 text-3xl font-black text-white tracking-tight">{user.fullName}</h2>
              <p className="mt-1 text-slate-400 text-xs font-semibold">Registration No. {user.registrationNumber}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-lg border border-white/5 bg-white/5 px-3 py-1.5 text-xs text-slate-300 font-medium">
                  Section {user.section}
                </span>

                <span className="rounded-lg border border-white/5 bg-white/5 px-3 py-1.5 text-xs text-slate-300 font-medium">
                  Batch {user.admissionYear}
                </span>

                {user.programCode && (
                  <span className="rounded-lg border border-white/5 bg-white/5 px-3 py-1.5 text-xs text-slate-300 font-medium">
                    Program: {user.programCode}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Overall Progress Widget */}
          <div className="shrink-0 rounded-2xl border border-white/10 p-6 bg-slate-900/60 shadow-xl min-w-56 hover:border-blue-500/20 transition duration-350">
            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Overall Progress</p>
            <p className={`mt-2.5 text-5xl font-black ${isOverallComplete ? "text-emerald-400" : "text-blue-400"}`}>
              {overallProgress}%
            </p>
            <p className="mt-2.5 text-xs text-slate-400 font-bold uppercase tracking-wider">
              {completedResources} / {totalResources} resources
            </p>
          </div>
        </div>
      </section>

      {/* Editing Panel (displays if editing state is active) */}
      {isEditing && (
        <section className="mt-8 rounded-3xl border border-white/10 bg-slate-900/40 p-6 sm:p-8 relative">
          <h3 className="text-xl font-bold">Edit Profile Details</h3>
          <p className="text-xs text-slate-400 mt-1">Modify your non-sensitive account metadata securely.</p>

          <div className="mt-6 grid gap-6 sm:grid-cols-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Academic Section</label>
              <input
                type="text"
                value={section}
                onChange={(e) => setSection(e.target.value.toUpperCase())}
                placeholder="e.g. K20CS"
                maxLength={15}
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#0B1220]/60 px-4 py-3 text-sm text-white outline-none focus:border-blue-500 shadow-inner"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Admission Year</label>
              <input
                type="number"
                value={admissionYear}
                onChange={(e) => setAdmissionYear(e.target.value)}
                placeholder="e.g. 2022"
                min={2000}
                max={2030}
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#0B1220]/60 px-4 py-3 text-sm text-white outline-none focus:border-blue-500 shadow-inner"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Mobile Number</label>
              <input
                type="text"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="e.g. 9876543210"
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#0B1220]/60 px-4 py-3 text-sm text-white outline-none focus:border-blue-500 shadow-inner"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Academic Program</label>
              <select
                value={programCode}
                onChange={(e) => setProgramCode(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-[#0B1220]/60 px-4 py-3 text-sm text-white outline-none focus:border-blue-500 shadow-inner cursor-pointer"
              >
                <option value="P132">P132 — B.Tech. CSE</option>
                <option value="P132-NNP">P132-NNP — B.Tech. CSE (AI/ML)</option>
              </select>
            </div>
          </div>

          {programCode !== (user.programCode || "") && (
            <div className="mt-6 rounded-xl border border-amber-500/25 bg-amber-500/10 p-4">
              <p className="text-xs font-semibold text-amber-300">
                ⚠️ WARNING: Changing your academic program will reset all your elective subject selections. You will need to select them again on the dashboard.
              </p>
            </div>
          )}

          {error && <p className="mt-4 text-xs font-bold text-red-400">⚠️ {error}</p>}

          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() => {
                setSection(user.section);
                setAdmissionYear(String(user.admissionYear));
                setMobileNumber(user.mobileNumber);
                setProgramCode(user.programCode || "");
                setIsEditing(false);
                setError("");
              }}
              className="rounded-xl border border-white/10 px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-400 transition hover:bg-white/5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="rounded-xl bg-blue-600 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-blue-500 disabled:opacity-50 cursor-pointer shadow-md"
            >
              {isLoading ? "Saving..." : "Save Details"}
            </button>
          </div>
        </section>
      )}

      {success && (
        <div className="mt-6 rounded-2xl border border-green-500/25 bg-green-500/10 p-4 text-sm text-green-400 font-semibold">
          🎉 {success}
        </div>
      )}

      {/* Badges and Milestones Section */}
      <section className="mt-12">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-400">Milestones</p>
          <h2 className="text-2xl font-black mt-1">Badges & Achievements</h2>
          <p className="text-slate-400 text-xs mt-1">
            Unlock achievements by completing topics, notes, PYQs, and maintaining daily study streaks.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Object.values(achievementsList).map((achievement) => {
            const isUnlocked = unlockedAchievements.has(achievement.id);
            return (
              <div
                key={achievement.id}
                className={`rounded-2xl border p-5 transition duration-300 relative overflow-hidden flex flex-col justify-between group ${
                  isUnlocked
                    ? "border-indigo-500/35 bg-indigo-500/[0.03] shadow-lg shadow-indigo-950/20 hover:border-indigo-400/50 hover:shadow-indigo-500/[0.05]"
                    : "border-white/5 bg-[#0B1220]/25 opacity-55 hover:opacity-80 hover:border-white/10"
                }`}
              >
                {isUnlocked && (
                  <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-indigo-500/5 blur-xl pointer-events-none group-hover:scale-150 transition-all duration-500" />
                )}
                
                <div>
                  <div className="flex items-center justify-between relative z-10">
                    <span className={`text-3xl transition duration-300 ${isUnlocked ? "scale-100 group-hover:scale-110 drop-shadow-[0_0_8px_rgba(99,102,241,0.2)]" : "grayscale opacity-50"}`}>
                      {achievement.icon}
                    </span>
                    {isUnlocked ? (
                      <span className="text-[9px] font-bold uppercase tracking-wider text-green-400 border border-green-500/30 bg-green-500/10 px-2.5 py-0.5 rounded-full shadow-inner animate-pulse">
                        Unlocked
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 border border-white/10 bg-white/5 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    )}
                  </div>
                  <h3 className={`mt-4 text-base font-bold transition duration-200 ${isUnlocked ? "text-slate-100 group-hover:text-indigo-400" : "text-slate-400"}`}>
                    {achievement.title}
                  </h3>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400 font-medium">{achievement.description}</p>
                </div>
                
                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider relative z-10">
                  <span className="text-slate-500">Reward</span>
                  <span className={isUnlocked ? "text-indigo-400" : "text-slate-500"}>+{achievement.bonusXP} XP</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Learning Progress Overview */}
      <section className="mt-12 rounded-3xl border border-white/10 p-6 sm:p-8 bg-slate-900/40 relative">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between relative z-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-400">Learning Progress</p>
            <h2 className="mt-2 text-2xl font-bold text-white">Your Complete Study Progress</h2>
            <p className="mt-2 max-w-2xl text-xs text-slate-400 leading-relaxed">
              Progress includes completed topics, notes, attempted MCQs and completed previous year questions.
            </p>
          </div>
          <p className={`text-5xl font-black shrink-0 ${isOverallComplete ? "text-emerald-400" : "text-blue-400"}`}>
            {overallProgress}%
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mt-8 relative z-10">
          <div className="mb-3 flex items-center justify-between gap-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Overall Resource Progress</p>
            <p className={`text-xs font-bold ${isOverallComplete ? "text-emerald-400" : "text-blue-400"}`}>
              {completedResources} / {totalResources}
            </p>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-950 border border-white/5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOverallComplete ? "bg-green-500 shadow-[0_0_12px_rgba(16,185,129,0.3)]" : "bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.3)]"
              }`}
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>

        {/* Overall Statistics */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3 relative z-10">
          <div className="rounded-2xl border border-white/10 p-5 bg-[#0B1220]/50 shadow-inner">
            <p className="text-[10px] uppercase font-bold text-slate-500">Total Resources</p>
            <p className="mt-2 text-3xl font-black text-white">{totalResources}</p>
          </div>
          <div className="rounded-2xl border border-green-500/20 bg-green-500/[0.03] p-5 shadow-inner">
            <p className="text-[10px] uppercase font-bold text-slate-500">Completed</p>
            <p className="mt-2 text-3xl font-black text-emerald-400">{completedResources}</p>
          </div>
          <div className="rounded-2xl border border-blue-500/20 bg-blue-500/[0.03] p-5 shadow-inner">
            <p className="text-[10px] uppercase font-bold text-slate-500">Remaining</p>
            <p className="mt-2 text-3xl font-black text-blue-400">{remainingResources}</p>
          </div>
        </div>
      </section>

      {/* Resource Breakdown */}
      <section className="mt-12">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-400">Progress Breakdown</p>
          <h2 className="mt-2 text-2xl font-bold">Learning Activity</h2>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Topics", icon: <BookOpen className="h-5 w-5" />, completed: completedTopics, total: totalTopics },
            { title: "Notes", icon: <FileText className="h-5 w-5" />, completed: completedNotes, total: totalNotes },
            { title: "MCQs", icon: <CheckCircle2 className="h-5 w-5" />, completed: completedMcqs, total: totalMcqs },
            { title: "PYQs", icon: <Award className="h-5 w-5" />, completed: completedPyqs, total: totalPyqs },
          ].map((resource) => {
            const resProgress = resource.total > 0 ? Math.round((resource.completed / resource.total) * 100) : 0;
            const resComplete = resource.total > 0 && resProgress === 100;
            return (
              <div
                key={resource.title}
                className={`rounded-2xl border p-6 transition duration-200 arch-card-interactive ${
                  resComplete ? "border-green-500/30 bg-green-500/[0.03]" : "border-white/10 bg-[#0B1220]/40"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border transition ${
                      resComplete 
                        ? "bg-green-500/10 text-green-400 border-green-500/20" 
                        : "bg-white/5 text-blue-400 border-white/10"
                    }`}
                  >
                    {resComplete ? <CheckCircle2 className="h-5 w-5 text-green-400" /> : resource.icon}
                  </div>
                  <span className={`text-sm font-bold ${resComplete ? "text-green-400" : "text-blue-400"}`}>
                    {resProgress}%
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-white">{resource.title}</h3>
                <p className="mt-1 text-xs text-slate-500 font-semibold">
                  {resource.completed} of {resource.total} completed
                </p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-950 border border-white/5">
                  <div
                    className={`h-full rounded-full ${resComplete ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.3)]" : "bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.3)]"}`}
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
          <p className="text-xs font-bold uppercase tracking-wider text-blue-400">Academic Progress</p>
          <h2 className="mt-2 text-2xl font-bold">Semester-wise Progress</h2>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {semesters.map((semester) => {
            return (
              <Link
                key={semester.id}
                href={`/semester/${semester.number}`}
                className="group rounded-2xl border border-white/10 p-6 transition duration-200 bg-[#0B1220]/40 arch-card-interactive"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-400">Semester {semester.number}</p>
                    <h3 className="mt-2 text-xl font-bold transition text-white group-hover:text-blue-400">{semester.title}</h3>
                  </div>
                </div>
                <p className="mt-5 text-xs font-bold uppercase tracking-wider text-blue-400 group-hover:text-blue-300 transition">View Semester →</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Academic Preferences */}
      <section className="mt-12">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-400">Academic Preferences</p>
          <h2 className="mt-2 text-2xl font-bold">Curriculum & Electives</h2>
          <p className="text-slate-400 text-xs mt-1">
            View your enrolled program and selected or automatically resolved elective tracks.
          </p>
        </div>

        <div className="mt-6 rounded-3xl border border-white/10 bg-slate-900/40 p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/5">
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-500">Enrolled Program</p>
              <h3 className="mt-1 text-xl font-bold text-white">
                {user.programCode === "P132"
                  ? "B.Tech. (Computer Science and Engineering)"
                  : user.programCode === "P132-NNP"
                  ? "B.Tech. (CSE - AI and ML)"
                  : "Program Not Selected"}
              </h3>
              <p className="text-xs text-slate-400 mt-1">Program Code: {user.programCode || "N/A"}</p>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Elective Selections</h4>
            {electiveSelections.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No elective selections resolved or selected yet.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {[...electiveSelections]
                  .sort((a, b) => a.semesterNumber - b.semesterNumber)
                  .map((sel) => (
                    <div
                      key={sel.id}
                      className="rounded-2xl border border-white/5 bg-white/[0.01] p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[10px] uppercase font-bold text-slate-500">{sel.basketName}</p>
                          <p className="text-sm font-bold text-white mt-1">
                            {sel.subjectName} ({sel.subjectCode})
                          </p>
                        </div>
                        <span className="shrink-0 rounded-lg bg-white/5 border border-white/10 px-2.5 py-1 text-[10px] font-bold text-slate-300">
                          Sem {sel.semesterNumber}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-2">
                        {sel.isAutoResolved ? (
                          <span className="rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 text-[9px] font-bold text-indigo-400 uppercase tracking-wider">
                            Auto-Resolved
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-400 uppercase tracking-wider">
                            Student Selected
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Account Info Cards */}
      <section className="mt-12">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-400">Account Details</p>
          <h2 className="mt-2 text-2xl font-bold">Your Information</h2>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: <User className="h-5 w-5 text-blue-400" />, label: "Full Name", value: user.fullName },
            { icon: <Trophy className="h-5 w-5 text-amber-400" />, label: "Registration Number", value: user.registrationNumber },
            { icon: <Users className="h-5 w-5 text-indigo-400" />, label: "Section", value: user.section },
            { icon: <Calendar className="h-5 w-5 text-purple-400" />, label: "Admission Year", value: String(user.admissionYear) },
            { icon: <Flame className="h-5 w-5 text-orange-400" />, label: "Daily Study Streak", value: `${user.streakCount} Days` },
            { icon: <Sparkles className="h-5 w-5 text-cyan-400" />, label: "Earned XP Points", value: `${user.xpPoints} XP` },
            { icon: <Smartphone className="h-5 w-5 text-emerald-400" />, label: "Mobile Number", value: user.mobileNumber || "Not Linked" },
            { icon: <Shield className="h-5 w-5 text-rose-400" />, label: "Account Role", value: user.role === "ADMIN" ? "Administrator" : "Student" },
            { icon: <Calendar className="h-5 w-5 text-slate-400" />, label: "Member Since", value: memberSince },
          ].map((item, idx) => (
            <div key={idx} className="rounded-2xl border border-white/10 bg-slate-900/40 p-6 transition duration-200 arch-card-interactive">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase font-bold text-slate-500">{item.label}</p>
                  <p className="mt-2 break-words font-semibold text-slate-200 text-sm leading-relaxed">{item.value}</p>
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
            <p className="text-xs font-bold uppercase tracking-wider text-blue-400">Account Security</p>
            <h2 className="mt-2 text-xl font-bold text-white">Keep your account secure</h2>
            <p className="mt-2 max-w-2xl text-xs text-slate-400 leading-relaxed">
              Use a strong password and never share your login credentials with anyone.
            </p>
          </div>
          <Link
            href="/profile/change-password"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-blue-600 px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-blue-500 shadow-md cursor-pointer"
          >
            Change Password →
          </Link>
        </div>
      </section>

      <div className="mt-8">
        <Link 
          href="/dashboard" 
          className="text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300 flex items-center gap-1.5"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
