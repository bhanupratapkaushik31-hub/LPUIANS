import Link from "next/link";
import { cookies } from "next/headers";
import {
  notFound,
  redirect,
} from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

import PYQProgressButton from "./PYQProgressButton";

type PYQsPageProps = {
  params: Promise<{
    unitId: string;
  }>;
};

export default async function PYQsPage({
  params,
}: PYQsPageProps) {
  // Get unit ID from URL
  const { unitId } = await params;

  // Get session cookie
  const cookieStore = await cookies();

  const sessionToken =
    cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  // Verify logged-in user
  const session =
    await verifySessionToken(sessionToken);

  if (!session) {
    redirect("/login");
  }

  // Get unit with subject and PYQs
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
      pyqs: {
        orderBy: [
          {
            year: "desc",
          },
          {
            createdAt: "desc",
          },
        ],
      },
    },
  });

  // Unit not found
  if (!unit) {
    notFound();
  }

  // Get all PYQ IDs in this unit
  const pyqIds = unit.pyqs.map(
    (pyq) => pyq.id
  );

  // Get current user's completed PYQs
  const completedProgress =
    pyqIds.length > 0
      ? await prisma.pYQProgress.findMany({
          where: {
            userId: session.userId,
            completed: true,
            pyqId: {
              in: pyqIds,
            },
          },
          select: {
            pyqId: true,
          },
        })
      : [];

  // Create Set for fast lookup
  const completedPYQIds = new Set(
    completedProgress.map(
      (progress) => progress.pyqId
    )
  );

  // Calculate progress
  const totalPYQs = unit.pyqs.length;

  const completedPYQs =
    completedPYQIds.size;

  const progressPercentage =
    totalPYQs > 0
      ? Math.round(
          (completedPYQs / totalPYQs) *
            100
        )
      : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Student Navigation */}
      <StudentNavbar />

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
              Previous Year Questions
            </h1>

            <p className="mt-3 text-slate-400">
              Practice previous year questions
              and access exam resources for{" "}
              {unit.title}.
            </p>
          </div>

          {/* PYQ Progress Overview */}
          <section className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
            <div className="grid gap-6 sm:grid-cols-3">
              {/* Total PYQs */}
              <div>
                <p className="text-sm text-slate-400">
                  Total PYQs
                </p>

                <p className="mt-2 text-4xl font-bold">
                  {totalPYQs}
                </p>
              </div>

              {/* Completed PYQs */}
              <div>
                <p className="text-sm text-slate-400">
                  Completed
                </p>

                <p className="mt-2 text-4xl font-bold text-green-400">
                  {completedPYQs}
                </p>
              </div>

              {/* Progress */}
              <div>
                <p className="text-sm text-slate-400">
                  Your Progress
                </p>

                <p
                  className={`mt-2 text-4xl font-bold ${
                    progressPercentage === 100 &&
                    totalPYQs > 0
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
                  PYQ Progress
                </p>

                <p
                  className={`text-sm font-semibold ${
                    progressPercentage === 100 &&
                    totalPYQs > 0
                      ? "text-green-400"
                      : "text-blue-400"
                  }`}
                >
                  {completedPYQs} / {totalPYQs}
                </p>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    progressPercentage === 100 &&
                    totalPYQs > 0
                      ? "bg-green-500"
                      : "bg-blue-500"
                  }`}
                  style={{
                    width: `${progressPercentage}%`,
                  }}
                />
              </div>

              {progressPercentage === 100 &&
                totalPYQs > 0 && (
                  <p className="mt-4 text-sm font-semibold text-green-400">
                    🎉 Great job! You have
                    completed all PYQs in this
                    unit.
                  </p>
                )}
            </div>
          </section>

          {/* PYQ List */}
          {unit.pyqs.length > 0 && (
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {unit.pyqs.map((pyq) => {
                const isCompleted =
                  completedPYQIds.has(pyq.id);

                return (
                  <article
                    key={pyq.id}
                    className={`flex flex-col rounded-2xl border p-6 transition hover:-translate-y-1 sm:p-7 ${
                      isCompleted
                        ? "border-green-500/20 bg-green-500/[0.04] hover:border-green-500/40"
                        : "border-white/10 bg-white/5 hover:border-blue-500/30 hover:bg-white/[0.07]"
                    }`}
                  >
                    {/* PYQ Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${
                          isCompleted
                            ? "bg-green-500/10 text-green-400"
                            : "bg-blue-600/10"
                        }`}
                      >
                        {isCompleted
                          ? "✓"
                          : "📄"}
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        {pyq.year && (
                          <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
                            {pyq.year}
                          </span>
                        )}

                        {isCompleted && (
                          <span className="rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-400">
                            Completed
                          </span>
                        )}
                      </div>
                    </div>

                    {/* PYQ Information */}
                    <div className="mt-5">
                      <p
                        className={`text-sm font-semibold ${
                          isCompleted
                            ? "text-green-400"
                            : "text-blue-400"
                        }`}
                      >
                        Previous Year Question
                      </p>

                      <h2 className="mt-2 text-xl font-bold">
                        {pyq.title}
                      </h2>

                      {pyq.description && (
                        <p className="mt-3 text-sm leading-7 text-slate-400">
                          {pyq.description}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="mt-auto pt-6">
                      {/* Open Question Paper */}
                      {pyq.fileUrl ? (
                        <a
                          href={pyq.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
                        >
                          Open Question Paper ↗
                        </a>
                      ) : (
                        <div className="rounded-lg border border-white/10 bg-slate-950/50 px-4 py-3 text-center">
                          <p className="text-sm text-slate-500">
                            Question paper file is
                            not available.
                          </p>
                        </div>
                      )}

                      {/* PYQ Progress Button */}
                      <PYQProgressButton
                        pyqId={pyq.id}
                        initialCompleted={
                          isCompleted
                        }
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* No PYQs */}
          {unit.pyqs.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600/10 text-2xl">
                📄
              </div>

              <h2 className="mt-5 text-xl font-bold">
                No PYQs Available
              </h2>

              <p className="mt-3 text-slate-400">
                Previous year questions have not
                been added to this unit yet.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}