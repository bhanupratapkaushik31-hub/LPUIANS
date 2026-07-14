"use client";

import Link from "next/link";
import { useState } from "react";

type Topic = {
  id: string;
  title: string;
  order: number;
};

type Note = {
  id: string;
  title: string;
  order: number;
};

type MCQ = {
  id: string;
};

type PYQ = {
  id: string;
  title: string;
};

type Unit = {
  id: string;
  number: number;
  title: string;
  description: string | null;
  topics: Topic[];
  notes: Note[];
  mcqs: MCQ[];
  pyqs: PYQ[];
};

type Subject = {
  id: string;
  name: string;
  code: string;
  description: string | null;
  units: Unit[];
};

type Semester = {
  id: string;
  number: number;
  title: string;
  subjects: Subject[];
};

type UserAchievement = {
  achievementId: string;
};

type User = {
  fullName: string;
  registrationNumber: string;
  section: string;
  admissionYear: number;
  xpPoints: number;
  streakCount: number;
  lastActiveDate: string | null;
  achievements: UserAchievement[];
};

type Announcement = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
};

type DashboardClientContentProps = {
  user: User;
  semesters: Semester[];
  totalSubjects: number;
  initialTopicIds: string[];
  initialNoteIds: string[];
  initialMcqIds: string[];
  initialPyqIds: string[];
  announcements: Announcement[];
};

export default function DashboardClientContent({
  user,
  semesters,
  totalSubjects,
  initialTopicIds,
  initialNoteIds,
  initialMcqIds,
  initialPyqIds,
  announcements,
}: DashboardClientContentProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const completedTopicIds = new Set(initialTopicIds);
  const completedNoteIds = new Set(initialNoteIds);
  const attemptedMcqIds = new Set(initialMcqIds);
  const completedPyqIds = new Set(initialPyqIds);

  // Filter logic for search query
  const lowercaseQuery = searchQuery.toLowerCase().trim();
  const isSearching = lowercaseQuery.length > 0;

  // Find matching subjects
  const matchedSubjects = semesters
    .flatMap((sem) => sem.subjects.map((sub) => ({ ...sub, semesterNumber: sem.number })))
    .filter(
      (sub) =>
        sub.code.toLowerCase().includes(lowercaseQuery) ||
        sub.name.toLowerCase().includes(lowercaseQuery) ||
        (sub.description && sub.description.toLowerCase().includes(lowercaseQuery))
    );

  // Find matching units
  const matchedUnits = semesters
    .flatMap((sem) =>
      sem.subjects.flatMap((sub) =>
        sub.units.map((unit) => ({
          ...unit,
          subjectCode: sub.code,
          subjectName: sub.name,
          semesterNumber: sem.number,
        }))
      )
    )
    .filter(
      (unit) =>
        unit.title.toLowerCase().includes(lowercaseQuery) ||
        (unit.description && unit.description.toLowerCase().includes(lowercaseQuery))
    );

  // Calculate overall progress across all resources
  const totalTopics = semesters.reduce(
    (acc, sem) =>
      acc + sem.subjects.reduce((sum, sub) => sum + sub.units.reduce((uSum, u) => uSum + u.topics.length, 0), 0),
    0
  );
  const totalNotes = semesters.reduce(
    (acc, sem) =>
      acc + sem.subjects.reduce((sum, sub) => sum + sub.units.reduce((uSum, u) => uSum + u.notes.length, 0), 0),
    0
  );
  const totalMCQs = semesters.reduce(
    (acc, sem) =>
      acc + sem.subjects.reduce((sum, sub) => sum + sub.units.reduce((uSum, u) => uSum + u.mcqs.length, 0), 0),
    0
  );
  const totalPYQs = semesters.reduce(
    (acc, sem) =>
      acc + sem.subjects.reduce((sum, sub) => sum + sub.units.reduce((uSum, u) => uSum + u.pyqs.length, 0), 0),
    0
  );

  const totalResources = totalTopics + totalNotes + totalMCQs + totalPYQs;
  const completedResources =
    completedTopicIds.size + completedNoteIds.size + attemptedMcqIds.size + completedPyqIds.size;

  const overallProgress =
    totalResources > 0 ? Math.round((completedResources / totalResources) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl">
      {/* Welcome & Gamification section */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Personalized Welcome Card */}
        <section className="lg:col-span-2 overflow-hidden arch-card bg-gradient-to-br from-slate-50 to-white border-slate-200/80 shadow-md p-7 sm:p-10 relative">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-blue-600 font-semibold">
                Student Portal
              </p>
              <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl text-[#0a1b33]">
                Welcome, {user.fullName.split(" ")[0]} 👋
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-400">
                Access unit-wise notes, practice interactive MCQ quizzes, and solve previous year papers to excel in exams.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 shrink-0">
              <div className="min-w-28 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-center shadow-sm">
                <p className="text-xs text-slate-500">Semesters</p>
                <p className="mt-1.5 text-2xl font-extrabold text-[#0a1b33] font-bold">{semesters.length}</p>
              </div>
              <div className="min-w-28 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-center shadow-sm">
                <p className="text-xs text-slate-500">Subjects</p>
                <p className="mt-1.5 text-2xl font-extrabold text-blue-400">{totalSubjects}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Gamification Sidebar Widget */}
        <section className="overflow-hidden arch-card bg-gradient-to-br from-slate-50 to-white border-slate-200/80 shadow-md p-6 flex flex-col justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600 font-semibold">
              Learning Statistics
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {/* Streak Widget */}
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-center shadow-sm">
                <p className="text-2xl">🔥</p>
                <p className="mt-1 text-sm font-bold text-[#0a1b33] font-bold">{user.streakCount} Days</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Streak</p>
              </div>
              {/* XP Widget */}
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-center shadow-sm">
                <p className="text-2xl">✨</p>
                <p className="mt-1 text-sm font-bold text-blue-400">{user.xpPoints}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Total XP</p>
              </div>
              {/* Badges Widget */}
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-center shadow-sm">
                <p className="text-2xl">🥇</p>
                <p className="mt-1 text-sm font-bold text-[#0a1b33] font-bold">{user.achievements.length}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Badges</p>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Overall Progress</span>
              <span className="font-semibold text-green-700">{overallProgress}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-green-500 transition-all duration-500"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>
        </section>
      </div>

      {/* Student metadata banner */}
      <section className="mt-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="arch-card-interactive p-4 flex items-center gap-3 shadow-sm">
            <span className="text-xl bg-blue-50 border border-blue-100 p-2 rounded-xl">🎓</span>
            <div className="min-w-0">
              <p className="text-xs text-slate-500">Registration Number</p>
              <p className="text-sm font-semibold truncate text-[#0a1b33] font-bold">{user.registrationNumber}</p>
            </div>
          </div>
          <div className="arch-card-interactive p-4 flex items-center gap-3 shadow-sm">
            <span className="text-xl bg-blue-50 border border-blue-100 p-2 rounded-xl">👥</span>
            <div>
              <p className="text-xs text-slate-500">Section</p>
              <p className="text-sm font-semibold text-[#0a1b33] font-bold">{user.section}</p>
            </div>
          </div>
          <div className="arch-card-interactive p-4 flex items-center gap-3 shadow-sm">
            <span className="text-xl bg-blue-50 border border-blue-100 p-2 rounded-xl">📅</span>
            <div>
              <p className="text-xs text-slate-500">Admission Year</p>
              <p className="text-sm font-semibold text-[#0a1b33] font-bold">{user.admissionYear}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Search and Discovery Section */}
      <section className="mt-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#0a1b33]">Academic Curriculum</h2>
            <p className="text-sm text-slate-400 mt-1">Explore subject content or search for codes and topics.</p>
          </div>
          <div className="relative w-full max-w-sm">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subjects, codes, or topics..."
              className="w-full rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 pl-10 text-sm text-[#0a1b33] outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/5"
            />
            <span className="absolute left-3.5 top-3.5 text-slate-500 text-sm">🔍</span>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-3.5 text-slate-500 hover:text-white text-xs font-bold"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Dynamic Search Results vs Semesters List */}
      {isSearching ? (
        <section className="mt-8 space-y-8">
          <div>
            <p className="text-sm font-medium text-slate-400">
              Found {matchedSubjects.length} subjects and {matchedUnits.length} units matching &quot;{searchQuery}&quot;
            </p>
          </div>

          {matchedSubjects.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-blue-400">Matching Subjects</h3>
              <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {matchedSubjects.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/subject/${encodeURIComponent(sub.code)}`}
                    className="group rounded-2xl border border-white/10 p-6 transition arch-card-interactive"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-0.5 text-xs font-semibold text-blue-400">
                        Semester {sub.semesterNumber}
                      </span>
                      <span className="text-xs text-slate-500 uppercase font-semibold">{sub.code}</span>
                    </div>
                    <h4 className="mt-4 text-lg font-bold group-hover:text-blue-400 transition">{sub.name}</h4>
                    <p className="mt-2 text-xs text-slate-400 truncate">{sub.description || "Explore study units."}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {matchedUnits.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-indigo-400">Matching Units</h3>
              <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {matchedUnits.map((unit) => (
                  <Link
                    key={unit.id}
                    href={`/unit/${unit.id}`}
                    className="group rounded-2xl border border-white/10 p-6 transition glass-panel-interactive"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <span className="text-xs text-slate-500 uppercase font-semibold">
                        Sem {unit.semesterNumber} · {unit.subjectCode}
                      </span>
                      <span className="text-xs text-slate-400 font-bold">Unit {unit.number}</span>
                    </div>
                    <h4 className="mt-4 text-base font-bold group-hover:text-indigo-400 transition">{unit.title}</h4>
                    <p className="mt-2 text-xs text-slate-400 truncate">{unit.description || "Click to study."}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {matchedSubjects.length === 0 && matchedUnits.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 p-12 text-center bg-white/[0.01]">
              <span className="text-3xl">🏜️</span>
              <h4 className="text-lg font-bold mt-4">No results found</h4>
              <p className="text-sm text-slate-500 mt-1">Try searching for other keywords, course codes or titles.</p>
            </div>
          )}
        </section>
      ) : (
        <section className="mt-8">
          {semesters.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {semesters.map((semester) => {
                const semesterTopicIds = semester.subjects.flatMap((sub) =>
                  sub.units.flatMap((u) => u.topics.map((t) => t.id))
                );
                const semesterNoteIds = semester.subjects.flatMap((sub) =>
                  sub.units.flatMap((u) => u.notes.map((n) => n.id))
                );
                const semesterMcqIds = semester.subjects.flatMap((sub) =>
                  sub.units.flatMap((u) => u.mcqs.map((m) => m.id))
                );
                const semesterPyqIds = semester.subjects.flatMap((sub) =>
                  sub.units.flatMap((u) => u.pyqs.map((p) => p.id))
                );

                const totalSemResources =
                  semesterTopicIds.length + semesterNoteIds.length + semesterMcqIds.length + semesterPyqIds.length;

                const completedSemTopics = semesterTopicIds.filter((id) => completedTopicIds.has(id)).length;
                const completedSemNotes = semesterNoteIds.filter((id) => completedNoteIds.has(id)).length;
                const completedSemMcqs = semesterMcqIds.filter((id) => attemptedMcqIds.has(id)).length;
                const completedSemPyqs = semesterPyqIds.filter((id) => completedPyqIds.has(id)).length;

                const completedSemResources =
                  completedSemTopics + completedSemNotes + completedSemMcqs + completedSemPyqs;

                const semesterProgress =
                  totalSemResources > 0 ? Math.round((completedSemResources / totalSemResources) * 100) : 0;

                const isSemesterComplete = totalSemResources > 0 && semesterProgress === 100;

                return (
                  <Link
                    key={semester.id}
                    href={`/semester/${semester.number}`}
                    className={`group relative overflow-hidden rounded-2xl border p-6 transition duration-200 glass-panel-interactive ${
                      isSemesterComplete
                        ? "border-green-200 bg-green-50/50 hover:border-green-300"
                        : "border-slate-200/80 hover:border-blue-200"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl font-bold transition ${
                          isSemesterComplete
                            ? "bg-green-50 text-green-700"
                            : "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white"
                        }`}
                      >
                        {isSemesterComplete ? "✓" : semester.number}
                      </div>

                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                          isSemesterComplete
                            ? "border-green-100 bg-green-50 text-green-700"
                            : "border-blue-100 bg-blue-50 text-blue-700"
                        }`}
                      >
                        {semesterProgress}%
                      </span>
                    </div>

                    <h3 className="mt-6 font-display text-xl font-bold text-[#0a1b33] transition group-hover:text-blue-600">
                      {semester.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-400">{semester.subjects.length} subjects available</p>

                    <div className="mt-6 flex justify-between text-xs text-slate-500">
                      <span>Progress</span>
                      <span>
                        {completedSemResources}/{totalSemResources} Done
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Notices & Announcements */}
      {announcements.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">Announcements & Updates</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {announcements.map((item) => (
              <article
                key={item.id}
                className="arch-card p-6 shadow-md bg-gradient-to-br from-slate-50 to-white border-slate-200/60 flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-bold text-[#0a1b33] font-bold">{item.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                  <p className="mt-4 text-sm text-slate-400 leading-relaxed whitespace-pre-wrap">
                    {item.content}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Recommended Learning Flow Guide */}
      <section className="mt-12 arch-card border-slate-200/60 p-6 sm:p-8 bg-slate-50 shadow-md">
        <p className="text-sm font-semibold text-blue-400">Recommended Learning Flow</p>
        <h2 className="mt-2 text-xl font-bold">Study → Revise → Practice → Prepare</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { number: "01", title: "Study Topics" },
            { number: "02", title: "Read Notes" },
            { number: "03", title: "Practice MCQs" },
            { number: "04", title: "Solve PYQs" },
          ].map((step) => (
            <div key={step.number} className="border border-slate-200 bg-white rounded-xl p-4 shadow-sm">
              <p className="text-xs font-bold text-blue-400">{step.number}</p>
              <p className="mt-2 text-sm font-semibold text-[#0a1b33] font-bold">{step.title}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
