"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search, X, BookOpen, FileText, HelpCircle, Layers,
  ChevronRight, GraduationCap, BookMarked, FlaskConical
} from "lucide-react";

interface Subject {
  id: string;
  code: string;
  name: string;
  unitCount: number;
  topicCount: number;
  noteCount: number;
  mcqCount: number;
  pyqCount: number;
}

interface Semester {
  id: string;
  number: number;
  title: string;
  subjects: Subject[];
}

interface AcademicsClientContentProps {
  semesters: Semester[];
  program: { code: string; name: string } | null;
  admissionYear: number;
}

// Estimate current semester from admission year
function estimateCurrentSemester(admissionYear: number): number {
  const now = new Date();
  const academicStartMonth = 7; // July
  const yearsElapsed = now.getFullYear() - admissionYear;
  const monthsIn = now.getMonth() + 1; // 1-indexed
  const semestersElapsed = yearsElapsed * 2 + (monthsIn >= academicStartMonth ? 1 : 0);
  return Math.max(1, Math.min(4, semestersElapsed));
}

export default function AcademicsClientContent({
  semesters,
  program,
  admissionYear,
}: AcademicsClientContentProps) {
  const currentSemester = estimateCurrentSemester(admissionYear);
  const [activeSemesterNumber, setActiveSemesterNumber] = useState(currentSemester);
  const [searchQuery, setSearchQuery] = useState("");

  const activeSemester = semesters.find((s) => s.number === activeSemesterNumber) ?? semesters[0];

  const filteredSubjects = activeSemester?.subjects.filter((subject) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      subject.name.toLowerCase().includes(q) ||
      subject.code.toLowerCase().includes(q)
    );
  }) ?? [];

  return (
    <div className="mx-auto max-w-6xl text-white space-y-10">

      {/* ── PAGE HEADER ── */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-theme-accent/30 bg-theme-accent/10 px-4 py-1 text-xs font-semibold text-theme-accent">
          <GraduationCap className="h-4 w-4" />
          Academic Library
        </div>
        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">
          Academics
        </h1>
        <p className="text-sm text-slate-400 max-w-xl leading-relaxed">
          Everything you need for your degree, organized semester by semester.
        </p>

        {/* Program Badge */}
        {program && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/60 px-4 py-2 text-xs font-medium text-slate-300">
            <BookMarked className="h-3.5 w-3.5 text-theme-accent" />
            <span className="font-bold text-white">{program.name}</span>
            <span className="text-slate-500">·</span>
            <span>Current Semester {currentSemester}</span>
          </div>
        )}
      </div>

      {/* ── SEMESTER TABS ── */}
      <div className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
          Select Semester
        </h2>
        <div className="flex flex-wrap gap-2">
          {semesters.map((sem) => {
            const isActive = sem.number === activeSemesterNumber;
            const isCurrent = sem.number === currentSemester;
            return (
              <button
                key={sem.id}
                onClick={() => {
                  setActiveSemesterNumber(sem.number);
                  setSearchQuery("");
                }}
                className={`relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition duration-200 cursor-pointer ${
                  isActive
                    ? "bg-theme-accent text-white shadow-lg shadow-theme-accent/20"
                    : "border border-white/10 bg-slate-900/40 text-slate-400 hover:border-theme-accent/40 hover:text-white"
                }`}
              >
                Semester {sem.number}
                {isCurrent && !isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                )}
                {isCurrent && isActive && (
                  <span className="text-[9px] rounded-full bg-white/20 px-1.5 py-0.5 font-bold">
                    Current
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── SEARCH + SUBJECTS ── */}
      {activeSemester && (
        <div className="space-y-5">
          {/* Section header + search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black tracking-tight text-white">
                Semester {activeSemester.number}
                <span className="ml-2 text-sm font-medium text-slate-400">
                  · {activeSemester.title}
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {activeSemester.subjects.length} subject{activeSemester.subjects.length !== 1 ? "s" : ""}
              </p>
            </div>

            {/* Inline search */}
            <div className="relative w-full sm:w-64 shrink-0">
              <Search className="absolute left-3 top-3 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search subjects or codes…"
                className="w-full rounded-xl border border-white/10 bg-slate-900/60 px-4 py-2.5 pl-9 pr-8 text-xs text-white placeholder-slate-500 outline-none focus:border-theme-accent focus:bg-slate-900 transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-2.5 p-0.5 rounded-full text-slate-500 hover:text-white transition cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Subject cards grid */}
          {filteredSubjects.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredSubjects.map((subject) => (
                <SubjectCard key={subject.id} subject={subject} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <FlaskConical className="h-10 w-10 text-slate-700 mb-4" />
              {searchQuery ? (
                <>
                  <p className="text-sm font-semibold text-slate-400">
                    No subjects matching &ldquo;{searchQuery}&rdquo;
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Try searching by subject code or full name.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold text-slate-400">
                    No subjects for Semester {activeSemester.number}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Content may not have been added yet.
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SubjectCard({ subject }: { subject: Subject }) {
  const resourceChips = [
    { label: `${subject.topicCount} Topics`, icon: BookOpen, color: "text-blue-400" },
    { label: `${subject.noteCount} Notes`, icon: FileText, color: "text-emerald-400" },
    { label: `${subject.mcqCount} MCQs`, icon: HelpCircle, color: "text-orange-400" },
    { label: `${subject.pyqCount} PYQs`, icon: Layers, color: "text-purple-400" },
  ].filter((c) => {
    const num = parseInt(c.label);
    return num > 0;
  });

  return (
    <Link
      href={`/subject/${subject.code}`}
      className="group rounded-2xl border border-white/10 bg-slate-900/50 p-5 flex flex-col gap-4 hover:border-theme-accent/40 hover:bg-slate-900 transition duration-200 hover:shadow-lg hover:shadow-theme-accent/5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="inline-block rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-black tracking-wider text-slate-400 mb-2">
            {subject.code}
          </span>
          <h3 className="text-sm font-bold text-white leading-snug group-hover:text-theme-accent transition-colors line-clamp-2">
            {subject.name}
          </h3>
        </div>
        <ChevronRight className="h-4 w-4 text-slate-600 group-hover:text-theme-accent group-hover:translate-x-0.5 transition shrink-0 mt-1" />
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[10px] text-slate-500 font-medium">
          {subject.unitCount} Unit{subject.unitCount !== 1 ? "s" : ""}
        </span>
        {resourceChips.length > 0 && (
          <>
            <span className="text-slate-700">·</span>
            {resourceChips.map((chip) => (
              <span
                key={chip.label}
                className={`inline-flex items-center gap-1 text-[10px] font-medium ${chip.color}`}
              >
                <chip.icon className="h-3 w-3" />
                {chip.label}
              </span>
            ))}
          </>
        )}
      </div>

      {/* CTA */}
      <div className="mt-auto">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-theme-accent group-hover:gap-2 transition-all">
          Open Subject
          <ChevronRight className="h-3 w-3" />
        </span>
      </div>
    </Link>
  );
}
