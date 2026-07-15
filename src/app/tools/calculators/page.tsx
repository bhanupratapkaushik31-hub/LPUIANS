"use client";

import React, { useState } from "react";
import { Calculator, Award, Percent, BookOpen, Clock, Calendar, CheckCircle } from "lucide-react";
import StudentNavbar from "@/components/StudentNavbar";

export default function CalculatorsPage() {
  const [activeTab, setActiveTab] = useState<"cgpa" | "attendance" | "marks">("cgpa");

  return (
    <div className="min-h-screen text-theme-fg">
      <StudentNavbar />
      
      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="border-b border-theme-border pb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-theme-accent">Tools & Utilities</p>
            <h1 className="mt-2 text-4xl font-black">Student Toolkit</h1>
            <p className="mt-2 text-xs text-theme-muted leading-relaxed">
              Calculate academic performance, plan GPA goals, track attendance requirements, and predict exam targets.
            </p>
          </div>

          {/* Tabs */}
          <div className="mt-8 flex flex-wrap gap-2.5 border-b border-theme-border pb-4">
            <button
              onClick={() => setActiveTab("cgpa")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                activeTab === "cgpa"
                  ? "bg-theme-accent text-[#070b0a] font-bold shadow-md"
                  : "text-theme-muted hover:text-theme-fg hover:bg-theme-surface"
              }`}
            >
              <Award className="h-4 w-4" />
              GPA & CGPA Calculator
            </button>
            <button
              onClick={() => setActiveTab("attendance")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                activeTab === "attendance"
                  ? "bg-theme-accent text-[#070b0a] font-bold shadow-md"
                  : "text-theme-muted hover:text-theme-fg hover:bg-theme-surface"
              }`}
            >
              <Clock className="h-4 w-4" />
              Attendance Targeter
            </button>
            <button
              onClick={() => setActiveTab("marks")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                activeTab === "marks"
                  ? "bg-theme-accent text-[#070b0a] font-bold shadow-md"
                  : "text-theme-muted hover:text-theme-fg hover:bg-theme-surface"
              }`}
            >
              <Percent className="h-4 w-4" />
              Required Marks Calculator
            </button>
          </div>

          {/* Calculator Container */}
          <div className="mt-8">
            {activeTab === "cgpa" && <CgpaCalculator />}
            {activeTab === "attendance" && <AttendanceCalculator />}
            {activeTab === "marks" && <MarksCalculator />}
          </div>
        </div>
      </main>
    </div>
  );
}

// ── CGPA & SGPA CALCULATOR ──
function CgpaCalculator() {
  const [courses, setCourses] = useState<{ id: number; name: string; grade: number; credits: number }[]>([
    { id: 1, name: "Course 1", grade: 10, credits: 4 },
    { id: 2, name: "Course 2", grade: 9, credits: 3 },
    { id: 3, name: "Course 3", grade: 8, credits: 4 },
  ]);

  const addCourse = () => {
    setCourses([...courses, { id: Date.now(), name: `Course ${courses.length + 1}`, grade: 10, credits: 3 }]);
  };

  const removeCourse = (id: number) => {
    if (courses.length > 1) {
      setCourses(courses.filter((c) => c.id !== id));
    }
  };

  const updateCourse = (id: number, field: "name" | "grade" | "credits", value: string | number) => {
    setCourses(courses.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  // Grade points map
  const gradeOptions = [
    { label: "O (Outstanding) [10]", value: 10 },
    { label: "A+ (Excellent) [9]", value: 9 },
    { label: "A (Very Good) [8]", value: 8 },
    { label: "B+ (Good) [7]", value: 7 },
    { label: "B (Above Average) [6]", value: 6 },
    { label: "C (Average) [5]", value: 5 },
    { label: "E (Pass) [4]", value: 4 },
    { label: "F (Fail) [0]", value: 0 },
  ];

  const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0);
  const weightedPoints = courses.reduce((sum, c) => sum + c.grade * c.credits, 0);
  const sgpa = totalCredits > 0 ? (weightedPoints / totalCredits).toFixed(2) : "0.00";

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Input panel */}
      <div className="lg:col-span-2 rounded-2xl border border-theme-border bg-theme-surface-elevated p-6 shadow-xl space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-theme-accent" />
          Enter Course Grades
        </h2>
        <div className="space-y-3">
          {courses.map((course, index) => (
            <div key={course.id} className="flex flex-wrap items-center gap-3 border-b border-theme-border pb-3 last:border-0 last:pb-0">
              <span className="text-xs font-bold text-theme-muted shrink-0 w-6">#{index + 1}</span>
              <input
                type="text"
                placeholder="Course Code / Name"
                value={course.name}
                onChange={(e) => updateCourse(course.id, "name", e.target.value)}
                className="flex-1 min-w-[120px] rounded-xl border border-theme-border bg-theme-surface px-3 py-2 text-xs text-theme-fg outline-none focus:border-theme-accent"
              />
              <div className="flex gap-2">
                <select
                  value={course.grade}
                  onChange={(e) => updateCourse(course.id, "grade", Number(e.target.value))}
                  className="rounded-xl border border-theme-border bg-theme-surface px-3 py-2 text-xs text-theme-fg outline-none focus:border-theme-accent"
                >
                  {gradeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <select
                  value={course.credits}
                  onChange={(e) => updateCourse(course.id, "credits", Number(e.target.value))}
                  className="rounded-xl border border-theme-border bg-theme-surface px-3 py-2 text-xs text-theme-fg outline-none focus:border-theme-accent"
                >
                  {[1, 2, 3, 4, 5].map((cred) => (
                    <option key={cred} value={cred}>{cred} Credits</option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => removeCourse(course.id)}
                className="text-xs font-bold text-red-400 hover:text-red-500 transition px-2 py-1 cursor-pointer"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
        <button
          onClick={addCourse}
          className="w-full mt-4 rounded-xl border border-dashed border-theme-border bg-theme-surface px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-theme-muted hover:text-theme-fg transition cursor-pointer"
        >
          + Add Course
        </button>
      </div>

      {/* Results side panel */}
      <div className="rounded-2xl border border-theme-border bg-theme-surface-elevated p-6 shadow-xl flex flex-col justify-between">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Calculator className="h-5 w-5 text-theme-accent" />
            GPA Summary
          </h2>
          <div className="mt-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Calculated SGPA</p>
            <p className="mt-2 text-6xl font-black text-theme-accent">{sgpa}</p>
          </div>
          <div className="mt-8 border-t border-theme-border pt-6 space-y-3">
            <div className="flex justify-between text-xs">
              <span className="text-theme-muted">Total Courses:</span>
              <span className="font-bold">{courses.length}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-theme-muted">Total Credits:</span>
              <span className="font-bold">{totalCredits}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-theme-muted">Weighted Grade Points:</span>
              <span className="font-bold">{weightedPoints}</span>
            </div>
          </div>
        </div>
        <div className="mt-8 rounded-xl bg-theme-surface border border-theme-border p-4 text-[10px] text-theme-muted leading-relaxed">
          💡 **Note**: CGPA is calculated as the average of SGPAs weighted by total credits per semester. Maintain &gt; 8.00 CGPA for eligibility in top placements.
        </div>
      </div>
    </div>
  );
}

// ── ATTENDANCE TARGETER ──
function AttendanceCalculator() {
  const [attended, setAttended] = useState<number>(30);
  const [total, setTotal] = useState<number>(40);
  const target = 75; // standard required attendance

  const currentPercent = total > 0 ? Math.round((attended / total) * 100) : 0;
  
  // Calculate requirements
  let statusMsg = "";
  let subText = "";
  if (currentPercent >= target) {
    // How many classes can we skip?
    // (attended) / (total + skip) >= 0.75 => skip <= (attended / 0.75) - total
    const skip = Math.floor(attended / 0.75 - total);
    statusMsg = `Safe! You can safely skip up to ${Math.max(0, skip)} classes.`;
    subText = `Skipping ${Math.max(0, skip)} classes will keep your attendance exactly at 75%.`;
  } else {
    // How many classes must we attend consecutively?
    // (attended + required) / (total + required) >= 0.75 => required >= (0.75 * total - attended) / 0.25
    const required = Math.ceil((0.75 * total - attended) / 0.25);
    statusMsg = `Deficit! You must attend the next ${required} classes consecutively.`;
    subText = `Attending ${required} more classes without missing will pull you up to 75%.`;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2 rounded-2xl border border-theme-border bg-theme-surface-elevated p-6 shadow-xl space-y-5">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Clock className="h-5 w-5 text-theme-accent" />
          Attendance Details
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-[10px] uppercase font-bold text-theme-muted">Classes Attended</label>
            <input
              type="number"
              value={attended}
              onChange={(e) => setAttended(Math.max(0, Number(e.target.value)))}
              className="mt-2 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-3 text-sm text-theme-fg outline-none focus:border-theme-accent"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase font-bold text-theme-muted">Total Classes Conducted</label>
            <input
              type="number"
              value={total}
              onChange={(e) => setTotal(Math.max(attended, Number(e.target.value)))}
              className="mt-2 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-3 text-sm text-theme-fg outline-none focus:border-theme-accent"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-theme-border bg-theme-surface-elevated p-6 shadow-xl flex flex-col justify-between">
        <div>
          <h2 className="text-xl font-bold">Analysis</h2>
          <div className="mt-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Current Attendance</p>
            <p className={`mt-2 text-6xl font-black ${currentPercent >= 75 ? "text-green-400" : "text-red-400"}`}>
              {currentPercent}%
            </p>
          </div>
          <div className="mt-6 border-t border-theme-border pt-6 text-center">
            <p className={`text-sm font-bold ${currentPercent >= 75 ? "text-green-400" : "text-amber-400"}`}>{statusMsg}</p>
            <p className="text-[10px] text-theme-muted mt-2 leading-relaxed">{subText}</p>
          </div>
        </div>
        <div className="mt-8 rounded-xl bg-theme-surface border border-theme-border p-4 text-[10px] text-theme-muted leading-relaxed">
          📢 **Rule**: In most engineering programs, a minimum of 75% attendance is required to sit for the End Semester Examinations (EST).
        </div>
      </div>
    </div>
  );
}

// ── REQUIRED MARKS CALCULATOR ──
function MarksCalculator() {
  const [internals, setInternals] = useState<number>(25); // out of 40
  const [mst, setMst] = useState<number>(18); // out of 30
  const [targetGrade, setTargetGrade] = useState<number>(80); // percentage goal (e.g. 80 for A)

  // EST target calculation
  // Let's assume evaluation weightage: Internals = 40%, MST = 30%, EST = 30%.
  // Total = Internals + MST + EST
  // targetGrade = Internals (out of 40) + MST (out of 30) + EST (out of 30)
  // EST required = targetGrade - internals - mst. (EST is graded out of 100, then scaled to 30 => EST_scaled = EST_actual * 0.3)
  // EST_actual * 0.3 = targetGrade - internals - mst
  // EST_actual = (targetGrade - internals - mst) / 0.3
  
  const currentTotalCA = internals + mst;
  const neededInESTScaled = Math.max(0, targetGrade - currentTotalCA);
  const neededInESTActual = neededInESTScaled / 0.3;
  const isPossible = neededInESTActual <= 100;

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2 rounded-2xl border border-theme-border bg-theme-surface-elevated p-6 shadow-xl space-y-5">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Percent className="h-5 w-5 text-theme-accent" />
          Academic Marks Predicter
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="text-[10px] uppercase font-bold text-theme-muted">CA / Internals (Max 40)</label>
            <input
              type="number"
              max={40}
              value={internals}
              onChange={(e) => setInternals(Math.min(40, Math.max(0, Number(e.target.value))))}
              className="mt-2 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-3 text-sm text-theme-fg outline-none focus:border-theme-accent"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase font-bold text-theme-muted">MST Marks (Max 30)</label>
            <input
              type="number"
              max={30}
              value={mst}
              onChange={(e) => setMst(Math.min(30, Math.max(0, Number(e.target.value))))}
              className="mt-2 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-3 text-sm text-theme-fg outline-none focus:border-theme-accent"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase font-bold text-theme-muted">Target Score (%)</label>
            <input
              type="number"
              max={100}
              value={targetGrade}
              onChange={(e) => setTargetGrade(Math.min(100, Math.max(0, Number(e.target.value))))}
              className="mt-2 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-3 text-sm text-theme-fg outline-none focus:border-theme-accent"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-theme-border bg-theme-surface-elevated p-6 shadow-xl flex flex-col justify-between">
        <div>
          <h2 className="text-xl font-bold">EST Target</h2>
          <div className="mt-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-theme-muted">Required in EST (Max 100)</p>
            {isPossible ? (
              <p className="mt-2 text-6xl font-black text-theme-accent">{neededInESTActual.toFixed(1)}/100</p>
            ) : (
              <p className="mt-2 text-3xl font-black text-red-400">Not Possible</p>
            )}
          </div>
          <div className="mt-6 border-t border-theme-border pt-6 text-center">
            <p className="text-[10px] text-theme-muted leading-relaxed">
              {isPossible 
                ? `You need ${neededInESTScaled.toFixed(1)}/30 scaled marks in the final theory exam to hit your target of ${targetGrade}%.`
                : `Even with 100/100 in EST, your maximum possible score is ${(currentTotalCA + 30).toFixed(1)}%. Lower your target goal.`
              }
            </p>
          </div>
        </div>
        <div className="mt-8 rounded-xl bg-theme-surface border border-theme-border p-4 text-[10px] text-theme-muted leading-relaxed">
          📝 **Formula**: Grade Weightage: Continuous Assessment (CA) = 40 points, Mid Term Exam (MST) = 30 points, End Term Exam (EST) = 30 points.
        </div>
      </div>
    </div>
  );
}
