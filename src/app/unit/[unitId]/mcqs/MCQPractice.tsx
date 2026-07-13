"use client";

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
  mcqs: MCQ[];
};

export default function MCQPractice({
  mcqs,
}: MCQPracticeProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, string>
  >({});

  const [checkedAnswers, setCheckedAnswers] = useState<
    Record<string, boolean>
  >({});

  function selectAnswer(
    mcqId: string,
    option: string
  ) {
    if (checkedAnswers[mcqId]) {
      return;
    }

    setSelectedAnswers((previous) => ({
      ...previous,
      [mcqId]: option,
    }));
  }

  function checkAnswer(mcqId: string) {
    if (!selectedAnswers[mcqId]) {
      return;
    }

    setCheckedAnswers((previous) => ({
      ...previous,
      [mcqId]: true,
    }));
  }

  function resetQuiz() {
    setSelectedAnswers({});
    setCheckedAnswers({});
  }

  // Quiz statistics
  const attemptedQuestions = Object.keys(
    checkedAnswers
  ).length;

  const correctAnswers = mcqs.filter(
    (mcq) =>
      checkedAnswers[mcq.id] &&
      selectedAnswers[mcq.id] ===
        mcq.correctOption
  ).length;

  const incorrectAnswers =
    attemptedQuestions - correctAnswers;

  const quizProgress =
    mcqs.length > 0
      ? Math.round(
          (attemptedQuestions / mcqs.length) * 100
        )
      : 0;

  const isQuizComplete =
    mcqs.length > 0 &&
    attemptedQuestions === mcqs.length;

  const finalScore =
    mcqs.length > 0
      ? Math.round(
          (correctAnswers / mcqs.length) * 100
        )
      : 0;

  return (
    <div className="mt-8">
      {/* Quiz Progress Overview */}
      <section className="mb-8 rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-400">
              Quiz Progress
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Your MCQ Performance
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Answer all questions to complete this
              practice session.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {/* Attempted */}
            <div className="min-w-24 rounded-xl border border-white/10 bg-slate-950/50 p-4 text-center">
              <p className="text-xs text-slate-500">
                Attempted
              </p>

              <p className="mt-1 text-2xl font-bold text-blue-400">
                {attemptedQuestions}
              </p>
            </div>

            {/* Correct */}
            <div className="min-w-24 rounded-xl border border-green-500/20 bg-green-500/[0.05] p-4 text-center">
              <p className="text-xs text-slate-500">
                Correct
              </p>

              <p className="mt-1 text-2xl font-bold text-green-400">
                {correctAnswers}
              </p>
            </div>

            {/* Incorrect */}
            <div className="min-w-24 rounded-xl border border-red-500/20 bg-red-500/[0.05] p-4 text-center">
              <p className="text-xs text-slate-500">
                Incorrect
              </p>

              <p className="mt-1 text-2xl font-bold text-red-400">
                {incorrectAnswers}
              </p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-7">
          <div className="mb-2 flex items-center justify-between gap-4">
            <p className="text-sm font-medium text-slate-300">
              Questions Completed
            </p>

            <p className="text-sm font-semibold text-blue-400">
              {attemptedQuestions} / {mcqs.length}
            </p>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-blue-500 transition-all duration-500"
              style={{
                width: `${quizProgress}%`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Final Result */}
      {isQuizComplete && (
        <section className="mb-8 rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-600/10 via-white/5 to-transparent p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-blue-400">
                Quiz Completed
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Your Final Result
              </h2>

              <p className="mt-3 text-slate-400">
                You answered {correctAnswers} out of{" "}
                {mcqs.length} questions correctly.
              </p>
            </div>

            <div className="shrink-0 text-left sm:text-right">
              <p className="text-5xl font-bold text-blue-400">
                {finalScore}%
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Final Score
              </p>
            </div>
          </div>

          {/* Result Message */}
          <div className="mt-6 rounded-xl border border-white/10 bg-slate-950/40 p-5">
            <p className="font-semibold text-slate-200">
              {finalScore >= 80
                ? "🎉 Excellent! Great understanding of this unit."
                : finalScore >= 60
                  ? "👍 Good job! Review the incorrect answers and try again."
                  : "📚 Keep practicing! Review the explanations and retry the quiz."}
            </p>
          </div>

          {/* Reset Quiz */}
          <button
            type="button"
            onClick={resetQuiz}
            className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            Retry Quiz
          </button>
        </section>
      )}

      {/* MCQ Questions */}
      <div className="space-y-6">
        {mcqs.map((mcq, index) => {
          const selectedOption =
            selectedAnswers[mcq.id];

          const isChecked =
            checkedAnswers[mcq.id];

          const isCorrect =
            selectedOption === mcq.correctOption;

          const options = [
            {
              key: "A",
              value: mcq.optionA,
            },
            {
              key: "B",
              value: mcq.optionB,
            },
            {
              key: "C",
              value: mcq.optionC,
            },
            {
              key: "D",
              value: mcq.optionD,
            },
          ];

          return (
            <article
              key={mcq.id}
              className={`rounded-2xl border p-6 transition sm:p-8 ${
                isChecked
                  ? isCorrect
                    ? "border-green-500/20 bg-green-500/[0.03]"
                    : "border-red-500/20 bg-red-500/[0.03]"
                  : "border-white/10 bg-white/5"
              }`}
            >
              {/* Question Header */}
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-bold ${
                    isChecked
                      ? isCorrect
                        ? "bg-green-500/20 text-green-400"
                        : "bg-red-500/20 text-red-400"
                      : "bg-blue-600 text-white"
                  }`}
                >
                  {isChecked
                    ? isCorrect
                      ? "✓"
                      : "✕"
                    : index + 1}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p
                      className={`text-sm font-semibold ${
                        isChecked
                          ? isCorrect
                            ? "text-green-400"
                            : "text-red-400"
                          : "text-blue-400"
                      }`}
                    >
                      Question {index + 1}
                    </p>

                    {isChecked && (
                      <span
                        className={`w-fit rounded-full border px-3 py-1 text-xs font-semibold ${
                          isCorrect
                            ? "border-green-500/20 bg-green-500/10 text-green-400"
                            : "border-red-500/20 bg-red-500/10 text-red-400"
                        }`}
                      >
                        {isCorrect
                          ? "Correct"
                          : "Incorrect"}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2 text-xl font-bold leading-8">
                    {mcq.question}
                  </h2>
                </div>
              </div>

              {/* Options */}
              <div className="mt-6 grid gap-3">
                {options.map((option) => {
                  const isSelected =
                    selectedOption === option.key;

                  const isCorrectOption =
                    mcq.correctOption === option.key;

                  let optionStyle =
                    "border-white/10 bg-slate-950/50 hover:border-blue-500/50 hover:bg-blue-500/5";

                  let optionCircleStyle =
                    "border-white/10 text-slate-400";

                  if (!isChecked && isSelected) {
                    optionStyle =
                      "border-blue-500 bg-blue-500/10";

                    optionCircleStyle =
                      "border-blue-500 bg-blue-500/20 text-blue-400";
                  }

                  if (
                    isChecked &&
                    isCorrectOption
                  ) {
                    optionStyle =
                      "border-green-500/50 bg-green-500/10";

                    optionCircleStyle =
                      "border-green-500 bg-green-500/20 text-green-400";
                  }

                  if (
                    isChecked &&
                    isSelected &&
                    !isCorrectOption
                  ) {
                    optionStyle =
                      "border-red-500/50 bg-red-500/10";

                    optionCircleStyle =
                      "border-red-500 bg-red-500/20 text-red-400";
                  }

                  return (
                    <button
                      key={option.key}
                      type="button"
                      disabled={isChecked}
                      onClick={() =>
                        selectAnswer(
                          mcq.id,
                          option.key
                        )
                      }
                      className={`flex w-full items-start gap-4 rounded-xl border p-4 text-left transition ${optionStyle} ${
                        isChecked
                          ? "cursor-default"
                          : "cursor-pointer"
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${optionCircleStyle}`}
                      >
                        {option.key}
                      </span>

                      <span className="pt-1 text-slate-200">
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
                  disabled={!selectedOption}
                  onClick={() =>
                    checkAnswer(mcq.id)
                  }
                  className="mt-6 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Check Answer
                </button>
              )}

              {/* Result */}
              {isChecked && (
                <div
                  className={`mt-6 rounded-xl border p-5 ${
                    isCorrect
                      ? "border-green-500/30 bg-green-500/10"
                      : "border-red-500/30 bg-red-500/10"
                  }`}
                >
                  <p
                    className={`font-bold ${
                      isCorrect
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    {isCorrect
                      ? "✓ Correct Answer!"
                      : `✕ Incorrect. Correct answer is ${mcq.correctOption}.`}
                  </p>

                  {mcq.explanation && (
                    <div className="mt-4 border-t border-white/10 pt-4">
                      <p className="text-sm font-semibold text-blue-400">
                        Explanation
                      </p>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-300">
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
      {attemptedQuestions > 0 &&
        !isQuizComplete && (
          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={resetQuiz}
              className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
            >
              Reset Quiz
            </button>
          </div>
        )}
    </div>
  );
}