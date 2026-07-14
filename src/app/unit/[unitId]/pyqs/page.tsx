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
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  // Verify logged-in user
  const session = await verifySessionToken(sessionToken);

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
  const pyqIds = unit.pyqs.map((pyq) => pyq.id);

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
    completedProgress.map((progress) => progress.pyqId)
  );

  // Calculate progress
  const totalPYQs = unit.pyqs.length;
  const completedPYQs = completedPYQIds.size;

  const progressPercentage =
    totalPYQs > 0
      ? Math.round((completedPYQs / totalPYQs) * 100)
      : 0;

  return (
    <div className="min-h-screen text-white">
      <StudentNavbar role={session?.role} />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-6xl">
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
            <h1 className="mt-2 text-4xl font-black text-white">Previous Year Questions</h1>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Examine and download previous year university questions for {unit.title}.
            </p>
          </div>

          {/* Progress Overview */}
          <section className="mt-8 rounded-2xl border border-white/10 bg-[#0B1220]/60 p-6 sm:p-8 shadow-xl">
            <div className="grid gap-6 sm:grid-cols-3">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500">Total PYQs</p>
                <p className="mt-2 text-4xl font-black text-white">{totalPYQs}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500">Completed PYQs</p>
                <p className="mt-2 text-4xl font-black text-emerald-400">{completedPYQs}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500">Your Progress</p>
                <p className="mt-2 text-4xl font-black text-blue-400">{progressPercentage}%</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-7">
              <div className="mb-2 flex items-center justify-between gap-4">
                <p className="text-[10px] uppercase font-bold text-slate-500">PYQ Progress</p>
                <p className="text-xs font-bold text-blue-400">{completedPYQs} / {totalPYQs}</p>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-950 border border-white/5">
                <div
                  className="h-full rounded-full bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.3)] transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              {progressPercentage === 100 && totalPYQs > 0 && (
                <p className="mt-4 text-xs font-bold text-green-400">
                  🎉 Great job! You have solved all PYQs in this unit.
                </p>
              )}
            </div>
          </section>

          {/* PYQs Grid */}
          {unit.pyqs.length > 0 && (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {unit.pyqs.map((pyq, index) => {
                const isCompleted = completedPYQIds.has(pyq.id);

                return (
                  <article
                    key={pyq.id}
                    className={`rounded-2xl border p-6 transition duration-200 shadow-xl flex flex-col justify-between ${
                      isCompleted
                        ? "border-green-500/25 bg-green-500/[0.03]"
                        : "border-white/10 bg-[#0B1220]/50"
                    }`}
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs font-bold text-slate-300">
                          PYQ #{index + 1}
                        </span>
                        <span className={`rounded-full border px-3 py-1 text-[10px] font-bold ${
                          isCompleted
                            ? "border-green-500/20 bg-green-500/10 text-green-400"
                            : "border-white/10 bg-white/5 text-slate-300"
                        }`}>
                          {pyq.year}
                        </span>
                      </div>

                      {/* Description */}
                      {pyq.description && (
                        <p className="mt-2 text-xs leading-relaxed text-slate-400">{pyq.description}</p>
                      )}

                      {/* Question Content */}
                      <h2 className="mt-4 text-base font-bold leading-relaxed text-white">{pyq.title}</h2>
                    </div>

                    <div className="mt-6 space-y-3">
                      {/* Link to Attachment */}
                      {pyq.fileUrl && (
                        <a
                          href={pyq.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex w-full items-center justify-center rounded-xl border border-blue-500/30 bg-blue-600/10 px-5 py-3 text-xs font-bold text-blue-400 transition hover:bg-blue-600/20 hover:border-blue-400/50 cursor-pointer"
                        >
                          View Question Paper ↗
                        </a>
                      )}

                      {/* Progress button */}
                      <PYQProgressButton
                        pyqId={pyq.id}
                        initialCompleted={isCompleted}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* No PYQs */}
          {unit.pyqs.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-white/10 p-12 text-center bg-white/[0.01]">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-white/5 text-2xl border border-white/10">
                📄
              </div>
              <h2 className="mt-5 text-base font-bold text-white">No PYQs Available</h2>
              <p className="mt-2 text-xs text-slate-500">Previous year questions have not been added to this unit yet.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}