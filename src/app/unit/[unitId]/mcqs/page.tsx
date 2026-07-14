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
  const sessionToken = cookieStore.get("session")?.value;

  // Redirect if user is not logged in
  if (!sessionToken) {
    redirect("/login");
  }

  // Verify logged-in user
  const session = await verifySessionToken(sessionToken);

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
  const mcqIds = unit.mcqs.map((mcq) => mcq.id);

  // Get attempted MCQs of current user
  const completedProgress =
    mcqIds.length > 0
      ? await prisma.mCQProgress.findMany({
          where: {
            userId: session.userId,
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
  const initialAttemptedIds = completedProgress.map(
    (progress) => progress.mcqId
  );

  // Total MCQs
  const totalQuestions = unit.mcqs.length;

  // Completed / attempted MCQs
  const completedQuestions = initialAttemptedIds.length;

  // Calculate MCQ progress percentage
  const progressPercentage =
    totalQuestions > 0
      ? Math.round((completedQuestions / totalQuestions) * 100)
      : 0;

  const isComplete = progressPercentage === 100 && totalQuestions > 0;

  return (
    <div className="min-h-screen text-white">
      <StudentNavbar role={session?.role} />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl">
          {/* Back Button */}
          <Link
            href={`/unit/${unit.id}`}
            className="text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300 flex items-center gap-1.5"
          >
            ← Back to Unit {unit.number}
          </Link>

          {/* Header */}
          <div className="mt-8 border-b border-white/5 pb-5">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
              {unit.subject.code} · Unit {unit.number}
            </p>
            <h1 className="mt-2 text-4xl font-black text-white">MCQ Practice</h1>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Test your understanding of {unit.title} by answering the questions below.
            </p>
          </div>

          {/* MCQ Progress Overview */}
          <section className="mt-8 rounded-2xl border border-white/10 bg-[#0B1220]/60 p-6 sm:p-8 shadow-xl">
            <div className="grid gap-6 sm:grid-cols-3">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500">Total Questions</p>
                <p className="mt-2 text-4xl font-black text-white">{totalQuestions}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500">Attempted</p>
                <p className="mt-2 text-4xl font-black text-emerald-400">{completedQuestions}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500">Your Progress</p>
                <p className={`mt-2 text-4xl font-black ${isComplete ? "text-emerald-400" : "text-blue-400"}`}>
                  {progressPercentage}%
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-7">
              <div className="mb-2 flex items-center justify-between gap-4">
                <p className="text-[10px] uppercase font-bold text-slate-500">MCQ Progress</p>
                <p className={`text-xs font-bold ${isComplete ? "text-green-400" : "text-blue-400"}`}>
                  {completedQuestions} / {totalQuestions}
                </p>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-950 border border-white/5">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isComplete
                      ? "bg-green-500 shadow-[0_0_12px_rgba(16,185,129,0.3)]"
                      : "bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.3)]"
                  }`}
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>

              {/* Completion Message */}
              {isComplete && (
                <p className="mt-4 text-xs font-bold text-green-400">
                  🎉 Great job! You have attempted all MCQs in this unit.
                </p>
              )}
            </div>
          </section>

          {/* MCQ Practice */}
          {unit.mcqs.length > 0 && (
            <MCQPractice
              unitId={unit.id}
              mcqs={unit.mcqs}
              initialAttemptedIds={initialAttemptedIds}
            />
          )}

          {/* No MCQs */}
          {unit.mcqs.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-white/10 p-12 text-center bg-white/[0.01]">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-white/5 text-2xl border border-white/10">
                ✅
              </div>
              <h2 className="mt-5 text-base font-bold text-white">No MCQs Available</h2>
              <p className="mt-2 text-xs text-slate-500">MCQs have not been added to this unit yet.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}