"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type MCQ = {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: string;
  explanation: string | null;
};

type MCQPracticeProps = {
  unitId: string;
  mcqs: MCQ[];
  initialAttemptedIds: string[];
};

export default function MCQPractice({
  unitId,
  mcqs,
  initialAttemptedIds,
}: MCQPracticeProps) {
  const router = useRouter();

  // Selected answers in current session
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});

  // Questions checked in current session
  const [checkedAnswers, setCheckedAnswers] = useState<Record<string, boolean>>({});

  // MCQs already attempted and saved in database
  const [attemptedIds, setAttemptedIds] = useState<Set<string>>(
    () => new Set(initialAttemptedIds)
  );

  // MCQs currently being saved
  const [savingIds, setSavingIds] = useState<Set<string>>(() => new Set());

  // Select an answer
  function selectAnswer(mcqId: string, option: string) {
    // Prevent changing answer after checking
    if (checkedAnswers[mcqId]) {
      return;
    }
    setSelectedAnswers((previous) => ({
      ...previous,
      [mcqId]: option,
    }));
  }

  // Check answer and save progress
  async function checkAnswer(mcqId: string) {
    const selectedOption = selectedAnswers[mcqId];

    // No option selected
    if (!selectedOption) {
      return;
    }

    // Prevent duplicate requests
    if (savingIds.has(mcqId)) {
      return;
    }

    // Show result immediately
    setCheckedAnswers((previous) => ({
      ...previous,
      [mcqId]: true,
    }));

    /*
      If this MCQ was already attempted before,
      we don't need to increase progress again.
      The student can still answer it again in the current UI session.
    */
    if (attemptedIds.has(mcqId)) {
      return;
    }

    // Add MCQ to saving state
    setSavingIds((previous) => {
      const next = new Set(previous);
      next.add(mcqId);
      return next;
    });

    try {
      // Save MCQ attempt in database
      const response = await fetch("/api/progress/mcq", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mcqId,
          selectedOption,
        }),
      });

      // Handle API error
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to save MCQ progress");
      }

      // Add MCQ to completed/attempted IDs
      setAttemptedIds((previous) => {
        const next = new Set(previous);
        next.add(mcqId);
        return next;
      });

      /*
        Refresh Server Components so:
        - MCQ page progress updates
        - Unit page progress updates
        - Dashboard progress can update
      */
      router.refresh();
    } catch (error) {
      console.error("Failed to save MCQ progress:", error);

      /*
        If database save failed,
        remove checked state so user can retry.
      */
      setCheckedAnswers((previous) => {
        const next = { ...previous };
        delete next[mcqId];
        return next;
      });
    } finally {
      // Remove saving state
      setSavingIds((previous) => {
        const next = new Set(previous);
        next.delete(mcqId);
        return next;
      });
    }
  }

  // Reset only current quiz UI
  function resetQuiz() {
    /*
      This does NOT delete saved database progress.
      It only allows the student to practice the questions again in the current session.
    */
    setSelectedAnswers({});
    setCheckedAnswers({});
  }

  // Reset database progress
  async function resetDatabaseProgress() {
    const confirmed = window.confirm(
      "Are you sure you want to reset your quiz progress for this unit? This will clear your score and statistics."
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/progress/mcq?unitId=${unitId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to reset MCQ progress");
      }

      // Clear states
      setSelectedAnswers({});
      setCheckedAnswers({});
      setAttemptedIds(new Set());

      // Refresh to update parent components/navbars progress count
      router.refresh();
    } catch (error) {
      console.error("Failed to reset MCQ progress:", error);
      alert("Something went wrong while resetting progress. Please try again.");
    }
  }

  // --------------------------------
  // CURRENT SESSION STATISTICS
  // --------------------------------

  const sessionAttemptedQuestions = Object.keys(checkedAnswers).length;

  const correctAnswers = mcqs.filter(
    (mcq) => checkedAnswers[mcq.id] && selectedAnswers[mcq.id] === mcq.correctOption
  ).length;

  const incorrectAnswers = sessionAttemptedQuestions - correctAnswers;

  // --------------------------------
  // PERSISTENT DATABASE PROGRESS
  // --------------------------------

  const completedQuestions = attemptedIds.size;

  const quizProgress =
    mcqs.length > 0 ? Math.round((completedQuestions / mcqs.length) * 100) : 0;

  // --------------------------------
  // CURRENT QUIZ FINAL RESULT
  // --------------------------------

  const isQuizComplete = mcqs.length > 0 && sessionAttemptedQuestions === mcqs.length;

  const finalScore =
    mcqs.length > 0 ? Math.round((correctAnswers / mcqs.length) * 100) : 0;

  return (
    <div className="mt-8">
      {/* Quiz Progress Overview */}
      <section className="mb-8 rounded-2xl border border-white/10 bg-[#0B1220]/60 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Progress Information */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-400">Quiz Progress</p>
            <h2 className="mt-2 text-2xl font-bold text-white">Your MCQ Performance</h2>
            <p className="mt-2 text-xs text-slate-400">Answer questions to complete your MCQ practice progress.</p>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-3 gap-3">
            <div className="min-w-24 rounded-xl border border-white/10 bg-white/5 p-4 text-center">
              <p className="text-[10px] uppercase font-bold text-slate-500">Completed</p>
              <p className="mt-1 text-2xl font-black text-blue-400">{completedQuestions}</p>
            </div>
            <div className="min-w-24 rounded-xl border border-green-500/20 bg-green-500/5 p-4 text-center">
              <p className="text-[10px] uppercase font-bold text-slate-500">Correct</p>
              <p className="mt-1 text-2xl font-black text-emerald-400">{correctAnswers}</p>
            </div>
            <div className="min-w-24 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-center">
              <p className="text-[10px] uppercase font-bold text-slate-500">Incorrect</p>
              <p className="mt-1 text-2xl font-black text-red-400">{incorrectAnswers}</p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-7">
          <div className="mb-2 flex items-center justify-between gap-4">
            <p className="text-[10px] uppercase font-bold text-slate-500">Questions Completed</p>
            <p className={`text-xs font-bold ${quizProgress === 100 && mcqs.length > 0 ? "text-green-400" : "text-blue-400"}`}>
              {completedQuestions} / {mcqs.length}
            </p>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-950 border border-white/5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                quizProgress === 100 && mcqs.length > 0
                  ? "bg-green-500 shadow-[0_0_12px_rgba(16,185,129,0.3)]"
                  : "bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.3)]"
              }`}
              style={{ width: `${quizProgress}%` }}
            />
          </div>

          {quizProgress === 100 && mcqs.length > 0 && (
            <p className="mt-4 text-xs font-bold text-green-400">
              ✓ All MCQs in this unit have been completed.
            </p>
          )}

          {completedQuestions > 0 && (
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={resetDatabaseProgress}
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-2.5 text-xs font-bold text-red-400 transition hover:bg-red-500/20 cursor-pointer"
              >
                Reset Quiz Progress
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Final Result */}
      {isQuizComplete && (
        <section className="mb-8 rounded-2xl border border-blue-500/20 bg-blue-500/[0.03] p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-400">Quiz Completed</p>
              <h2 className="mt-2 text-2xl font-bold text-white">Your Final Result</h2>
              <p className="mt-3 text-slate-400 text-xs">
                You answered {correctAnswers} out of {mcqs.length} questions correctly.
              </p>
            </div>

            <div className="shrink-0 text-left sm:text-right">
              <p className="text-5xl font-black text-blue-400">{finalScore}%</p>
              <p className="mt-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider">Final Score</p>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-white/5 bg-slate-950/50 p-5">
            <p className="font-semibold text-xs text-slate-300">
              {finalScore >= 80
                ? "🎉 Excellent! Great understanding of this unit."
                : finalScore >= 60
                  ? "👍 Good job! Review the incorrect answers and try again."
                  : "📚 Keep practicing! Review the explanations and retry the quiz."}
            </p>
          </div>

          <button
            type="button"
            onClick={resetQuiz}
            className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white transition hover:bg-blue-500 cursor-pointer shadow-lg shadow-blue-900/30"
          >
            Retry Quiz
          </button>
        </section>
      )}

      {/* MCQ Questions */}
      <div className="space-y-5">
        {mcqs.map((mcq, index) => {
          const selectedOption = selectedAnswers[mcq.id];
          const isChecked = checkedAnswers[mcq.id];
          const isCorrect = selectedOption === mcq.correctOption;
          const isPreviouslyCompleted = attemptedIds.has(mcq.id);
          const isSaving = savingIds.has(mcq.id);

          const options = [
            { key: "A", value: mcq.optionA },
            { key: "B", value: mcq.optionB },
            { key: "C", value: mcq.optionC },
            { key: "D", value: mcq.optionD },
          ];

          return (
            <article
              key={mcq.id}
              className={`rounded-2xl border p-6 transition duration-200 sm:p-8 shadow-xl ${
                isChecked
                  ? isCorrect
                    ? "border-green-500/25 bg-green-500/[0.03]"
                    : "border-red-500/25 bg-red-500/[0.03]"
                  : isPreviouslyCompleted
                    ? "border-green-500/25 bg-green-500/[0.03]"
                    : "border-white/10 bg-[#0B1220]/50"
              }`}
            >
              {/* Question Header */}
              <div className="flex items-start gap-4">
                {/* Question Number / Status */}
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-black text-sm ${
                  isChecked
                    ? isCorrect
                      ? "bg-green-500/10 text-green-400 border border-green-500/20"
                      : "bg-red-500/10 text-red-400 border border-red-500/20"
                    : isPreviouslyCompleted
                      ? "bg-green-500/10 text-green-400 border border-green-500/20"
                      : "bg-blue-600 text-white shadow-[0_0_12px_rgba(59,130,246,0.3)]"
                }`}>
                  {isChecked
                    ? isCorrect ? "✓" : "✕"
                    : isPreviouslyCompleted ? "✓" : index + 1}
                </div>

                {/* Question Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className={`text-[10px] font-bold uppercase tracking-wider ${
                      isChecked
                        ? isCorrect ? "text-green-400" : "text-red-400"
                        : isPreviouslyCompleted ? "text-green-400" : "text-blue-400"
                    }`}>
                      Question {index + 1}
                    </p>

                    {isPreviouslyCompleted && !isChecked && (
                      <span className="w-fit rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-green-400">
                        Completed
                      </span>
                    )}

                    {isChecked && (
                      <span className={`w-fit rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                        isCorrect
                          ? "border-green-500/20 bg-green-500/10 text-green-400"
                          : "border-red-500/20 bg-red-500/10 text-red-400"
                      }`}>
                        {isCorrect ? "Correct" : "Incorrect"}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2 text-base font-bold leading-relaxed text-white">{mcq.question}</h2>
                </div>
              </div>

              {/* Options */}
              <div className="mt-6 grid gap-3">
                {options.map((option) => {
                  const isSelected = selectedOption === option.key;
                  const isCorrectOption = mcq.correctOption === option.key;

                  let optionStyle = "border-white/10 bg-white/5 hover:border-blue-400/40 hover:bg-blue-600/5 hover:shadow-[0_0_15px_rgba(59,130,246,0.02)]";
                  let optionCircleStyle = "border-white/10 text-slate-400 bg-white/5";

                  if (!isChecked && isSelected) {
                    optionStyle = "border-blue-500 bg-blue-600/[0.08] shadow-[0_0_15px_rgba(59,130,246,0.12)]";
                    optionCircleStyle = "border-blue-500/60 bg-blue-600/20 text-blue-400";
                  }

                  if (isChecked && isCorrectOption) {
                    optionStyle = "border-green-500 bg-green-500/[0.08] shadow-[0_0_15px_rgba(34,197,94,0.12)]";
                    optionCircleStyle = "border-green-500/40 bg-green-500/15 text-green-400";
                  }

                  if (isChecked && isSelected && !isCorrectOption) {
                    optionStyle = "border-red-500 bg-red-500/[0.08] shadow-[0_0_15px_rgba(239,68,68,0.12)]";
                    optionCircleStyle = "border-red-500/40 bg-red-500/15 text-red-400";
                  }

                  return (
                    <button
                      key={option.key}
                      type="button"
                      disabled={isChecked}
                      onClick={() => selectAnswer(mcq.id, option.key)}
                      className={`flex w-full items-start gap-4 rounded-xl border p-4 text-left transition duration-200 active:scale-[0.99] ${optionStyle} ${
                        isChecked ? "cursor-default" : "cursor-pointer"
                      }`}
                    >
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-black ${optionCircleStyle}`}>
                        {option.key}
                      </span>
                      <span className="pt-1 text-slate-300 text-xs font-medium leading-relaxed">
                        {option.value}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Check Answer Button */}
              {!isChecked && (
                <button
                  type="button"
                  disabled={!selectedOption || isSaving}
                  onClick={() => checkAnswer(mcq.id)}
                  className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer shadow-lg shadow-blue-900/30"
                >
                  {isSaving ? "Saving..." : "Check Answer"}
                </button>
              )}

              {/* Answer Result */}
              {isChecked && (
                <div className={`mt-6 rounded-xl border p-5 animate-in fade-in slide-in-from-top-4 duration-300 ${
                  isCorrect ? "border-green-500/20 bg-green-500/5" : "border-red-500/20 bg-red-500/5"
                }`}>
                  <p className={`text-xs font-bold ${isCorrect ? "text-green-400" : "text-red-400"}`}>
                    {isCorrect
                      ? "✓ Correct Answer!"
                      : `✕ Incorrect. Correct answer is ${mcq.correctOption}.`}
                  </p>

                  {mcq.explanation && (
                    <div className="mt-4 border-t border-white/5 pt-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-blue-400">Explanation</p>
                      <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-300">
                        {mcq.explanation}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Bottom Reset Button */}
      {sessionAttemptedQuestions > 0 && !isQuizComplete && (
        <div className="mt-8 flex justify-end">
          <button
            type="button"
            onClick={resetQuiz}
            className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-xs font-bold text-slate-400 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
          >
            Reset Current Session
          </button>
        </div>
      )}
    </div>
  );
}