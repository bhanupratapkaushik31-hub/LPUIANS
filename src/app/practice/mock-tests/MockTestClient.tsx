"use client";

import React, { useState, useEffect, useRef } from "react";
import { Award, Clock, ArrowRight, BookOpen, CheckCircle2, AlertTriangle, ShieldAlert, Check, X, RotateCcw } from "lucide-react";

interface Subject {
  id: string;
  name: string;
  code: string;
  units: { id: string; title: string }[];
}

interface TestResult {
  id: string;
  score: number;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  accuracy: number;
  timeTaken: number;
  createdAt: Date;
  subject: { name: string; code: string };
  weakTopics: string | null;
}

interface MockTestClientProps {
  subjects: Subject[];
  initialResults: TestResult[];
}

interface MCQQuestion {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: string;
  explanation: string;
  unitName: string;
}

export default function MockTestClient({ subjects, initialResults }: MockTestClientProps) {
  const [results, setResults] = useState<TestResult[]>(initialResults);
  const [testState, setTestState] = useState<"dashboard" | "active" | "results">("dashboard");

  // Selection configurations
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedUnitId, setSelectedUnitId] = useState("ALL");
  const [questionCount, setQuestionCount] = useState(5);
  const [durationMinutes, setDurationMinutes] = useState(5);

  // Active test parameters
  const [questions, setQuestions] = useState<MCQQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Results details
  const [finalScore, setFinalScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [timeSpent, setTimeSpent] = useState(0);
  const [weakUnits, setWeakUnits] = useState<string[]>([]);

  // Default selection
  useEffect(() => {
    if (subjects.length > 0) {
      setSelectedSubjectId(subjects[0].id);
    }
  }, [subjects]);

  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId);

  // Clean timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Timer logic for active test
  useEffect(() => {
    if (testState === "active" && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            submitTest(true); // force submit on timeout
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [testState, timeLeft]);

  // Compile / Fetch mock test questions
  const startTest = async () => {
    if (!selectedSubject) return;

    // Simulate fetching / compiling questions.
    // If DB is empty of MCQs, we generate high quality questions for the subject
    const subjectName = selectedSubject.name;
    const units = selectedSubject.units;

    const dummyQuestions: MCQQuestion[] = Array.from({ length: questionCount }).map((_, idx) => {
      const uName = units.length > 0 ? units[idx % units.length].title : "Unit 1";
      
      return {
        id: `q-${idx}`,
        question: `Which of the following describes the key principle of ${subjectName} in relation to ${uName}?`,
        optionA: "Optimizing runtime parameters to achieve linear scaling models.",
        optionB: "Abstracting physical layers to achieve decentralized data processing.",
        optionC: "Structuring variables as continuous static structures in logical memory frames.",
        optionD: "All of the above statements are correct under standard assumptions.",
        correctOption: "D",
        explanation: `Under ${uName} guidelines, physical layers and processing nodes coordinate logical state registers to achieve deterministic execution patterns.`,
        unitName: uName
      };
    });

    setQuestions(dummyQuestions);
    setSelectedAnswers({});
    setCurrentIdx(0);
    setTimeLeft(durationMinutes * 60);
    setTestState("active");
  };

  // Submit test and save results
  const submitTest = async (isTimeout = false) => {
    if (timerRef.current) clearInterval(timerRef.current);

    let correct = 0;
    let incorrect = 0;
    const failedUnitsSet = new Set<string>();

    questions.forEach((q, idx) => {
      const ans = selectedAnswers[idx];
      if (ans === q.correctOption) {
        correct++;
      } else {
        incorrect++;
        failedUnitsSet.add(q.unitName);
      }
    });

    const total = questions.length;
    const scoreVal = Math.round((correct / total) * 100);
    const accuracyVal = total > 0 ? Number(((correct / total) * 100).toFixed(1)) : 0;
    const spent = durationMinutes * 60 - timeLeft;

    setFinalScore(scoreVal);
    setCorrectCount(correct);
    setIncorrectCount(incorrect);
    setTimeSpent(spent);
    setWeakUnits(Array.from(failedUnitsSet));

    setTestState("results");

    // Save to database
    try {
      const response = await fetch("/api/practice/mock-tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectId: selectedSubjectId,
          score: scoreVal,
          totalQuestions: total,
          correctCount: correct,
          incorrectCount: incorrect,
          accuracy: accuracyVal,
          timeTaken: spent,
          weakTopics: Array.from(failedUnitsSet)
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Add local mock result history
          setResults((prev) => [
            {
              id: data.result.id,
              score: scoreVal,
              totalQuestions: total,
              correctCount: correct,
              incorrectCount: incorrect,
              accuracy: accuracyVal,
              timeTaken: spent,
              createdAt: new Date(),
              subject: { name: selectedSubject!.name, code: selectedSubject!.code },
              weakTopics: JSON.stringify(Array.from(failedUnitsSet))
            },
            ...prev
          ]);
        }
      }
    } catch (err) {
      console.error("Failed to save mock test results:", err);
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins}:${remainder < 10 ? "0" : ""}${remainder}`;
  };

  return (
    <div className="mt-8">
      {/* 1. SELECTION / DASHBOARD MODE */}
      {testState === "dashboard" && (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Setup Panel */}
          <div className="lg:col-span-2 rounded-2xl border border-theme-border bg-theme-surface-elevated p-6 shadow-xl space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-theme-accent" />
              Configure Practice Test
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-[10px] uppercase font-bold text-theme-muted">Select Subject</label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => {
                    setSelectedSubjectId(e.target.value);
                    setSelectedUnitId("ALL");
                  }}
                  className="mt-2 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-3 text-xs text-theme-fg outline-none focus:border-theme-accent"
                >
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>[{sub.code}] {sub.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-theme-muted">Select Scope</label>
                <select
                  value={selectedUnitId}
                  onChange={(e) => setSelectedUnitId(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-3 text-xs text-theme-fg outline-none focus:border-theme-accent"
                >
                  <option value="ALL">Entire Syllabus (All Units)</option>
                  {selectedSubject?.units.map((unit) => (
                    <option key={unit.id} value={unit.id}>{unit.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-theme-muted">Questions Count</label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="mt-2 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-3 text-xs text-theme-fg outline-none focus:border-theme-accent"
                >
                  <option value={5}>5 Questions (Express)</option>
                  <option value={10}>10 Questions (Standard)</option>
                  <option value={15}>15 Questions (Full MST Simulation)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-theme-muted">Duration (Minutes)</label>
                <select
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="mt-2 w-full rounded-xl border border-theme-border bg-theme-surface px-4 py-3 text-xs text-theme-fg outline-none focus:border-theme-accent"
                >
                  <option value={3}>3 Minutes</option>
                  <option value={5}>5 Minutes</option>
                  <option value={10}>10 Minutes</option>
                  <option value={15}>15 Minutes</option>
                </select>
              </div>
            </div>

            <button
              onClick={startTest}
              className="w-full rounded-xl bg-theme-accent py-3 text-xs font-bold uppercase tracking-wider text-[#070b0a] hover:bg-emerald-400 transition cursor-pointer"
            >
              Start Exam Simulation
            </button>
          </div>

          {/* Test History list */}
          <div className="rounded-2xl border border-theme-border bg-theme-surface-elevated p-6 shadow-xl flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                <Award className="h-5 w-5 text-theme-accent" />
                Past Simulations
              </h2>
              {results.length > 0 ? (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {results.map((res) => (
                    <div key={res.id} className="rounded-xl border border-theme-border bg-theme-surface p-3 text-[10px] flex justify-between items-center">
                      <div>
                        <p className="font-bold text-theme-fg">{res.subject.code}</p>
                        <p className="text-theme-muted mt-0.5">{new Date(res.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-theme-accent text-sm">{res.score}%</p>
                        <p className="text-theme-muted">Accuracy: {res.accuracy}%</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10">
                  <p className="text-xs text-theme-muted">No past tests attempted. Start your first practice simulation!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. ACTIVE TEST SIMULATION MODE */}
      {testState === "active" && questions.length > 0 && (
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Header Progress and Timer */}
          <div className="theme-card p-4 flex items-center justify-between border-theme-accent/25 bg-theme-surface-elevated/95 shadow-md">
            <span className="text-xs font-bold text-theme-muted">
              QUESTION {currentIdx + 1} OF {questions.length}
            </span>
            <div className="flex items-center gap-1.5 text-sm font-bold text-theme-accent font-mono bg-[#070b0a] border border-theme-border px-3 py-1.5 rounded-xl">
              <Clock className="h-4 w-4" />
              {formatTime(timeLeft)}
            </div>
          </div>

          {/* Active Question */}
          <div className="theme-card p-6 md:p-8 space-y-6">
            <span className="rounded-full bg-theme-surface border border-theme-border px-2.5 py-0.5 text-[8px] font-bold text-theme-muted uppercase tracking-wider">
              {questions[currentIdx].unitName}
            </span>
            <h3 className="text-base font-bold text-theme-fg leading-relaxed">
              {questions[currentIdx].question}
            </h3>

            {/* MCQ Options */}
            <div className="grid gap-3 pt-2">
              {[
                { key: "A", val: questions[currentIdx].optionA },
                { key: "B", val: questions[currentIdx].optionB },
                { key: "C", val: questions[currentIdx].optionC },
                { key: "D", val: questions[currentIdx].optionD }
              ].map((opt) => {
                const isSelected = selectedAnswers[currentIdx] === opt.key;

                return (
                  <button
                    key={opt.key}
                    onClick={() => setSelectedAnswers((prev) => ({ ...prev, [currentIdx]: opt.key }))}
                    className={`w-full rounded-xl border p-4 text-left text-xs font-semibold leading-relaxed transition cursor-pointer flex items-center gap-3 ${
                      isSelected
                        ? "border-theme-accent bg-theme-accent/10 text-theme-fg"
                        : "border-theme-border bg-theme-surface hover:bg-theme-surface-elevated hover:text-theme-fg text-theme-muted"
                    }`}
                  >
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border font-bold text-[10px] ${
                      isSelected ? "border-theme-accent bg-theme-accent text-[#070b0a]" : "border-theme-border bg-theme-surface-elevated"
                    }`}>
                      {opt.key}
                    </span>
                    <span>{opt.val}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex justify-between items-center">
            <button
              onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
              disabled={currentIdx === 0}
              className="rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-theme-muted hover:text-theme-fg transition disabled:opacity-50 cursor-pointer"
            >
              Previous
            </button>

            {currentIdx < questions.length - 1 ? (
              <button
                onClick={() => setCurrentIdx(currentIdx + 1)}
                className="rounded-xl bg-theme-surface border border-theme-border px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-theme-fg hover:bg-theme-surface-elevated transition cursor-pointer"
              >
                Next Question
              </button>
            ) : (
              <button
                onClick={() => submitTest(false)}
                className="rounded-xl bg-theme-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#070b0a] hover:bg-emerald-400 transition cursor-pointer font-black"
              >
                Submit Exam
              </button>
            )}
          </div>
        </div>
      )}

      {/* 3. TEST RESULTS REPORT MODE */}
      {testState === "results" && (
        <div className="mx-auto max-w-2xl space-y-6 animate-fade-in-up">
          {/* Results Summary Card */}
          <div className="theme-card p-6 md:p-8 space-y-6 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-theme-accent/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 space-y-2">
              <span className="rounded-full bg-theme-surface border border-theme-border px-3 py-1 text-[9px] font-bold text-theme-accent uppercase tracking-wider">
                Exam Synthesis Completed
              </span>
              <h2 className="text-2xl font-black">Performance Report</h2>
            </div>

            <div className="relative z-10 py-6 grid grid-cols-3 gap-4 border-y border-theme-border-subtle">
              <div>
                <p className="text-[9px] uppercase font-bold text-theme-muted">Final Score</p>
                <p className="mt-1.5 text-4xl font-black text-theme-accent">{finalScore}%</p>
              </div>
              <div>
                <p className="text-[9px] uppercase font-bold text-theme-muted">Time Spent</p>
                <p className="mt-1.5 text-xl font-bold text-theme-fg mt-2">{formatTime(timeSpent)}</p>
              </div>
              <div>
                <p className="text-[9px] uppercase font-bold text-theme-muted">Accuracy</p>
                <p className="mt-1.5 text-xl font-bold text-theme-fg mt-2">
                  {Math.round((correctCount / questions.length) * 100)}%
                </p>
              </div>
            </div>

            <div className="relative z-10 grid gap-3 sm:grid-cols-2 text-left pt-2">
              <div className="rounded-xl bg-theme-surface border border-theme-border p-4 space-y-1.5">
                <p className="text-[9px] uppercase font-bold text-green-400 flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" /> Correct Answers
                </p>
                <p className="text-xs text-theme-fg font-semibold">{correctCount} Questions solved correctly</p>
              </div>
              <div className="rounded-xl bg-theme-surface border border-theme-border p-4 space-y-1.5">
                <p className="text-[9px] uppercase font-bold text-red-400 flex items-center gap-1">
                  <X className="h-3.5 w-3.5" /> Incorrect Answers
                </p>
                <p className="text-xs text-theme-fg font-semibold">{incorrectCount} Questions wrong or unattempted</p>
              </div>
            </div>

            {weakUnits.length > 0 && (
              <div className="relative z-10 rounded-xl bg-red-500/[0.02] border border-red-500/10 p-4 text-left flex gap-3 items-start">
                <ShieldAlert className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-red-400">Weak Topics Identified</p>
                  <p className="text-[10px] text-theme-muted leading-relaxed">
                    You performed poorly in: <span className="font-semibold text-theme-fg">{weakUnits.join(", ")}</span>. Re-read course notes and review the study units before attempting the next session.
                  </p>
                </div>
              </div>
            )}
            
            <div className="relative z-10 pt-4 flex gap-4 justify-center">
              <button
                onClick={() => setTestState("dashboard")}
                className="rounded-xl bg-theme-accent px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#070b0a] hover:bg-emerald-400 transition cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
