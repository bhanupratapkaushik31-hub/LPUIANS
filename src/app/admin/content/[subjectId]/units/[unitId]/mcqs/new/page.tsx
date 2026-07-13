"use client";

import Link from "next/link";
import { FormEvent, use, useState } from "react";
import { useRouter } from "next/navigation";

type NewMCQPageProps = {
  params: Promise<{
    subjectId: string;
    unitId: string;
  }>;
};

export default function NewMCQPage({
  params,
}: NewMCQPageProps) {
  const { subjectId, unitId } = use(params);

  const router = useRouter();

  const [question, setQuestion] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctOption, setCorrectOption] = useState("A");
  const [explanation, setExplanation] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      setIsLoading(true);
      setError("");

      const response = await fetch(
        `/api/admin/subjects/${subjectId}/units/${unitId}/mcqs`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question,
            optionA,
            optionB,
            optionC,
            optionD,
            correctOption,
            explanation,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error || "Failed to create MCQ."
        );
        return;
      }

      router.push(
        `/admin/content/${subjectId}/units/${unitId}/mcqs`
      );

      router.refresh();
    } catch (error) {
      console.error("Create MCQ error:", error);

      setError(
        "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-3xl">
        {/* Back Button */}
        <Link
          href={`/admin/content/${subjectId}/units/${unitId}/mcqs`}
          className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
        >
          ← Back to MCQs
        </Link>

        {/* Header */}
        <div className="mt-8">
          <p className="text-sm font-semibold text-blue-400">
            LPUIANS Administration
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Add New MCQ
          </h1>

          <p className="mt-3 text-slate-400">
            Create a multiple-choice question for this unit.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-10 space-y-6 rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8"
        >
          {/* Question */}
          <div>
            <label
              htmlFor="question"
              className="block text-sm font-semibold text-slate-300"
            >
              Question
            </label>

            <textarea
              id="question"
              rows={4}
              required
              value={question}
              onChange={(event) =>
                setQuestion(event.target.value)
              }
              placeholder="Enter the MCQ question..."
              className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* Option A */}
          <div>
            <label
              htmlFor="optionA"
              className="block text-sm font-semibold text-slate-300"
            >
              Option A
            </label>

            <input
              id="optionA"
              type="text"
              required
              value={optionA}
              onChange={(event) =>
                setOptionA(event.target.value)
              }
              placeholder="Enter option A"
              className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* Option B */}
          <div>
            <label
              htmlFor="optionB"
              className="block text-sm font-semibold text-slate-300"
            >
              Option B
            </label>

            <input
              id="optionB"
              type="text"
              required
              value={optionB}
              onChange={(event) =>
                setOptionB(event.target.value)
              }
              placeholder="Enter option B"
              className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* Option C */}
          <div>
            <label
              htmlFor="optionC"
              className="block text-sm font-semibold text-slate-300"
            >
              Option C
            </label>

            <input
              id="optionC"
              type="text"
              required
              value={optionC}
              onChange={(event) =>
                setOptionC(event.target.value)
              }
              placeholder="Enter option C"
              className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* Option D */}
          <div>
            <label
              htmlFor="optionD"
              className="block text-sm font-semibold text-slate-300"
            >
              Option D
            </label>

            <input
              id="optionD"
              type="text"
              required
              value={optionD}
              onChange={(event) =>
                setOptionD(event.target.value)
              }
              placeholder="Enter option D"
              className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* Correct Option */}
          <div>
            <label
              htmlFor="correctOption"
              className="block text-sm font-semibold text-slate-300"
            >
              Correct Answer
            </label>

            <select
              id="correctOption"
              required
              value={correctOption}
              onChange={(event) =>
                setCorrectOption(event.target.value)
              }
              className="mt-2 w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500"
            >
              <option value="A">Option A</option>
              <option value="B">Option B</option>
              <option value="C">Option C</option>
              <option value="D">Option D</option>
            </select>
          </div>

          {/* Explanation */}
          <div>
            <label
              htmlFor="explanation"
              className="block text-sm font-semibold text-slate-300"
            >
              Explanation
              <span className="ml-2 font-normal text-slate-500">
                Optional
              </span>
            </label>

            <textarea
              id="explanation"
              rows={5}
              value={explanation}
              onChange={(event) =>
                setExplanation(event.target.value)
              }
              placeholder="Explain why the selected answer is correct..."
              className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4">
              <p className="text-sm text-red-400">
                {error}
              </p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading
                ? "Creating MCQ..."
                : "Create MCQ"}
            </button>

            <Link
              href={`/admin/content/${subjectId}/units/${unitId}/mcqs`}
              className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold transition hover:bg-white/10"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}