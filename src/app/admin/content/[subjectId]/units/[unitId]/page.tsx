import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

type UnitContentPageProps = {
  params: Promise<{
    subjectId: string;
    unitId: string;
  }>;
};

export default async function UnitContentPage({
  params,
}: UnitContentPageProps) {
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

  // Get unit with subject and content counts
  const unit = await prisma.unit.findFirst({
    where: {
      id: unitId,
      subjectId,
    },
    include: {
      subject: {
        include: {
          semester: true,
        },
      },
      _count: {
        select: {
          topics: true,
          notes: true,
          mcqs: true,
          pyqs: true,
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
          href={`/admin/content/${subjectId}`}
          className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
        >
          ← Back to {unit.subject.code}
        </Link>

        {/* Header */}
        <div className="mt-8">
          <p className="text-sm font-semibold text-blue-400">
            Semester {unit.subject.semester.number} ·{" "}
            {unit.subject.code}
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Unit {unit.number}: {unit.title}
          </h1>

          {unit.description && (
            <p className="mt-3 max-w-3xl leading-7 text-slate-400">
              {unit.description}
            </p>
          )}

          <p className="mt-3 text-slate-500">
            Manage topics, notes, MCQs and previous year questions
            for this unit.
          </p>
        </div>

        {/* Content Management */}
        <div className="mt-12">
          <p className="text-sm font-semibold text-blue-400">
            Content Management
          </p>

          <h2 className="mt-2 text-2xl font-bold">
            Manage Unit Content
          </h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {/* Topics */}
            <Link
              href={`/admin/content/${subjectId}/units/${unitId}/topics`}
              className="group rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-blue-500/50 hover:bg-white/10"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-blue-400">
                    Topics
                  </p>

                  <h3 className="mt-2 text-3xl font-bold">
                    {unit._count.topics}
                  </h3>
                </div>

                <span className="text-2xl">📚</span>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-400">
                Add and manage topics with detailed study content.
              </p>

              <p className="mt-5 text-sm font-semibold text-blue-400">
                Manage Topics →
              </p>
            </Link>

            {/* Notes */}
            <Link
              href={`/admin/content/${subjectId}/units/${unitId}/notes`}
              className="group rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-blue-500/50 hover:bg-white/10"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-blue-400">
                    Notes
                  </p>

                  <h3 className="mt-2 text-3xl font-bold">
                    {unit._count.notes}
                  </h3>
                </div>

                <span className="text-2xl">📝</span>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-400">
                Add notes, written content and study resources.
              </p>

              <p className="mt-5 text-sm font-semibold text-blue-400">
                Manage Notes →
              </p>
            </Link>

            {/* MCQs */}
            <Link
              href={`/admin/content/${subjectId}/units/${unitId}/mcqs`}
              className="group rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-blue-500/50 hover:bg-white/10"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-blue-400">
                    MCQs
                  </p>

                  <h3 className="mt-2 text-3xl font-bold">
                    {unit._count.mcqs}
                  </h3>
                </div>

                <span className="text-2xl">✅</span>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-400">
                Add multiple-choice questions and explanations.
              </p>

              <p className="mt-5 text-sm font-semibold text-blue-400">
                Manage MCQs →
              </p>
            </Link>

            {/* PYQs */}
            <Link
              href={`/admin/content/${subjectId}/units/${unitId}/pyqs`}
              className="group rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-blue-500/50 hover:bg-white/10"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-blue-400">
                    PYQs
                  </p>

                  <h3 className="mt-2 text-3xl font-bold">
                    {unit._count.pyqs}
                  </h3>
                </div>

                <span className="text-2xl">📄</span>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-400">
                Add and manage previous year questions.
              </p>

              <p className="mt-5 text-sm font-semibold text-blue-400">
                Manage PYQs →
              </p>
            </Link>
          </div>
        </div>

        {/* Unit Information */}
        <div className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-6">
          <p className="text-sm font-semibold text-blue-400">
            Unit Information
          </p>

          <div className="mt-5 grid gap-6 sm:grid-cols-3">
            <div>
              <p className="text-sm text-slate-500">
                Subject
              </p>

              <p className="mt-1 font-semibold">
                {unit.subject.code}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Unit Number
              </p>

              <p className="mt-1 font-semibold">
                Unit {unit.number}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Total Content
              </p>

              <p className="mt-1 font-semibold">
                {unit._count.topics +
                  unit._count.notes +
                  unit._count.mcqs +
                  unit._count.pyqs}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}