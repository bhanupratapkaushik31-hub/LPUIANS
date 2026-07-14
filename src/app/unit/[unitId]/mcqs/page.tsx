import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

import MCQPractice from "./MCQPractice";

type MCQsPageProps = {
  params: Promise<{
    unitId: string;
  }>;
};

export default async function MCQsPage({
  params,
}: MCQsPageProps) {
  // Get unit ID from URL
  const { unitId } = await params;

  // Get session cookie
  const cookieStore = await cookies();
  const sessionToken =
    cookieStore.get("session")?.value;

  // Redirect if user is not logged in
  if (!sessionToken) {
    redirect("/login");
  }

  // Verify logged-in user
  const session =
    await verifySessionToken(sessionToken);

  // Redirect if session is invalid
  if (!session) {
    redirect("/login");
  }

  // Get unit with subject and MCQs
  const unit = await prisma.unit.findUnique({
    where: {
      id: unitId,
    },
    include: {
      subject: {
        include: {
          semester: true,
        },
      },

      mcqs: {
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  });

  // Unit not found
  if (!unit) {
    notFound();
  }

  // Get all MCQ IDs of this unit
  const mcqIds = unit.mcqs.map(
    (mcq) => mcq.id
  );

  // Get attempted MCQs of current user
  const completedProgress =
    mcqIds.length > 0
      ? await prisma.mCQProgress.findMany({
          where: {
            userId: session.userId,

            // MCQ is considered completed
            // when it has been attempted
            attempted: true,

            mcqId: {
              in: mcqIds,
            },
          },

          select: {
            mcqId: true,
          },
        })
      : [];

  // Get IDs of already attempted MCQs
  const initialAttemptedIds =
    completedProgress.map(
      (progress) => progress.mcqId
    );

  // Total MCQs
  const totalQuestions =
    unit.mcqs.length;

  // Completed / attempted MCQs
  const completedQuestions =
    initialAttemptedIds.length;

  // Calculate MCQ progress percentage
  const progressPercentage =
    totalQuestions > 0
      ? Math.round(
          (completedQuestions /
            totalQuestions) *
            100
        )
      : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Student Navigation */}
      <StudentNavbar role={session?.role} />

      {/* Main Content */}
      <main className="px-6 py-12">
        <div className="mx-auto max-w-5xl">
          {/* Back Button */}
          <Link
            href={`/unit/${unit.id}`}
            className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
          >
            ← Back to Unit {unit.number}
          </Link>

          {/* Header */}
          <div className="mt-10">
            <p className="text-sm font-semibold text-blue-400">
              {unit.subject.code} · Unit{" "}
              {unit.number}
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              MCQ Practice
            </h1>

            <p className="mt-3 text-slate-400">
              Test your understanding of{" "}
              {unit.title} by answering the
              questions below.
            </p>
          </div>

          {/* MCQ Progress Overview */}
          <section className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
            <div className="grid gap-6 sm:grid-cols-3">
              {/* Total Questions */}
              <div>
                <p className="text-sm text-slate-400">
                  Total Questions
                </p>

                <p className="mt-2 text-4xl font-bold">
                  {totalQuestions}
                </p>
              </div>

              {/* Completed Questions */}
              <div>
                <p className="text-sm text-slate-400">
                  Attempted
                </p>

                <p className="mt-2 text-4xl font-bold text-green-400">
                  {completedQuestions}
                </p>
              </div>

              {/* Progress Percentage */}
              <div>
                <p className="text-sm text-slate-400">
                  Your Progress
                </p>

                <p
                  className={`mt-2 text-4xl font-bold ${
                    progressPercentage ===
                      100 &&
                    totalQuestions > 0
                      ? "text-green-400"
                      : "text-blue-400"
                  }`}
                >
                  {progressPercentage}%
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-7">
              <div className="mb-2 flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-slate-300">
                  MCQ Progress
                </p>

                <p
                  className={`text-sm font-semibold ${
                    progressPercentage ===
                      100 &&
                    totalQuestions > 0
                      ? "text-green-400"
                      : "text-blue-400"
                  }`}
                >
                  {completedQuestions} /{" "}
                  {totalQuestions}
                </p>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    progressPercentage ===
                      100 &&
                    totalQuestions > 0
                      ? "bg-green-500"
                      : "bg-blue-500"
                  }`}
                  style={{
                    width: `${progressPercentage}%`,
                  }}
                />
              </div>

              {/* Completion Message */}
              {progressPercentage === 100 &&
                totalQuestions > 0 && (
                  <p className="mt-4 text-sm font-semibold text-green-400">
                    🎉 Great job! You have
                    attempted all MCQs in this
                    unit.
                  </p>
                )}
            </div>
          </section>

          {/* MCQ Practice */}
          {unit.mcqs.length > 0 && (
            <MCQPractice
              unitId={unit.id}
              mcqs={unit.mcqs}
              initialAttemptedIds={
                initialAttemptedIds
              }
            />
          )}

          {/* No MCQs */}
          {unit.mcqs.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600/10 text-2xl">
                ✅
              </div>

              <h2 className="mt-5 text-xl font-bold">
                No MCQs Available
              </h2>

              <p className="mt-3 text-slate-400">
                MCQs have not been added to
                this unit yet.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}