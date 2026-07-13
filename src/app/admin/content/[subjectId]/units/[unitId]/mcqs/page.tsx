import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import DeleteMCQButton from "@/components/DeleteMCQButton";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

type MCQsPageProps = {
  params: Promise<{
    subjectId: string;
    unitId: string;
  }>;
};

export default async function MCQsPage({
  params,
}: MCQsPageProps) {
  // Check session
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);

  if (!session) {
    redirect("/login");
  }

  // Check admin role
  const currentUser = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      role: true,
    },
  });

  if (!currentUser) {
    redirect("/login");
  }

  if (currentUser.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Get URL parameters
  const { subjectId, unitId } = await params;

  // Get unit and MCQs
  const unit = await prisma.unit.findFirst({
    where: {
      id: unitId,
      subjectId,
    },
    include: {
      subject: true,
      mcqs: {
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  });

  if (!unit) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Back Button */}
        <Link
          href={`/admin/content/${subjectId}/units/${unitId}`}
          className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
        >
          ← Back to Unit Content
        </Link>

        {/* Header */}
        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-400">
              {unit.subject.code} · Unit {unit.number}
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              MCQs
            </h1>

            <p className="mt-3 text-slate-400">
              Manage multiple-choice questions for {unit.title}.
            </p>
          </div>

          <Link
            href={`/admin/content/${subjectId}/units/${unitId}/mcqs/new`}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            + Add MCQ
          </Link>
        </div>

        {/* MCQ Count */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6">
          <p className="text-sm text-slate-400">
            Total MCQs
          </p>

          <p className="mt-2 text-4xl font-bold">
            {unit.mcqs.length}
          </p>
        </div>

        {/* MCQ List */}
        {unit.mcqs.length > 0 && (
          <div className="mt-8 space-y-5">
            {unit.mcqs.map((mcq, index) => (
              <div
                key={mcq.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-blue-500/30 hover:bg-white/[0.07]"
              >
                <div className="flex flex-col gap-4 sm:flex-row">
                  {/* Question Number */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 font-bold">
                    {index + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    {/* Question */}
                    <p className="text-sm font-semibold text-blue-400">
                      Question {index + 1}
                    </p>

                    <h2 className="mt-2 text-lg font-bold leading-7">
                      {mcq.question}
                    </h2>

                    {/* Options */}
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {[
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
                      ].map((option) => {
                        const isCorrect =
                          mcq.correctOption === option.key;

                        return (
                          <div
                            key={option.key}
                            className={`rounded-lg border p-4 ${
                              isCorrect
                                ? "border-green-500/30 bg-green-500/10"
                                : "border-white/10 bg-slate-950/50"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <span
                                className={`font-bold ${
                                  isCorrect
                                    ? "text-green-400"
                                    : "text-blue-400"
                                }`}
                              >
                                {option.key}.
                              </span>

                              <span
                                className={
                                  isCorrect
                                    ? "text-green-300"
                                    : "text-slate-300"
                                }
                              >
                                {option.value}
                              </span>
                            </div>

                            {isCorrect && (
                              <p className="mt-2 text-xs font-semibold text-green-400">
                                ✓ Correct Answer
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    {mcq.explanation && (
                      <div className="mt-5 rounded-lg border border-blue-500/20 bg-blue-500/10 p-4">
                        <p className="text-sm font-semibold text-blue-400">
                          Explanation
                        </p>

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">
                          {mcq.explanation}
                        </p>
                      </div>
                    )}

                    {/* MCQ Actions */}
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      {/* Edit MCQ Button */}
                      <Link
                        href={`/admin/content/${subjectId}/units/${unitId}/mcqs/${mcq.id}/edit`}
                        className="inline-flex items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-400 transition hover:bg-amber-500/20"
                      >
                        Edit
                      </Link>

                      {/* Delete MCQ Button */}
                      <DeleteMCQButton
                        subjectId={subjectId}
                        unitId={unitId}
                        mcqId={mcq.id}
                        question={mcq.question}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No MCQs */}
        {unit.mcqs.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
            <h2 className="text-xl font-bold">
              No MCQs Added
            </h2>

            <p className="mt-3 text-slate-400">
              Add the first MCQ for Unit {unit.number}.
            </p>

            <Link
              href={`/admin/content/${subjectId}/units/${unitId}/mcqs/new`}
              className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
            >
              + Add First MCQ
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}