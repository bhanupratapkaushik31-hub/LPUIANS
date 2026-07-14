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
    <main className="min-h-screen bg-[#f9fafb] px-6 py-12 text-[#0a1b33]">
      <div className="mx-auto max-w-6xl">
        {/* Back Button */}
        <Link
          href={`/admin/content/${subjectId}`}
          className="text-sm font-semibold text-blue-600 transition hover:text-blue-500"
        >
          ← Back to {unit.subject.code}
        </Link>

        {/* Header */}
        <div className="mt-8">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Semester {unit.subject.semester.number} · {unit.subject.code}
          </p>

          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#0a1b33]">
            Unit {unit.number}: {unit.title}
          </h1>

          {unit.description && (
            <p className="mt-3 max-w-3xl leading-relaxed text-slate-500">
              {unit.description}
            </p>
          )}

          <p className="mt-3 text-sm text-slate-400 font-semibold">
            Manage topics, notes, MCQs and previous year questions for this unit.
          </p>
        </div>

        {/* Content Management */}
        <div className="mt-12 border-t border-slate-100 pt-8">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Content Management
          </p>

          <h2 className="mt-2 text-2xl font-bold text-[#0a1b33]">
            Manage Unit Content
          </h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {/* Topics */}
            <Link
              href={`/admin/content/${subjectId}/units/${unitId}/topics`}
              className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200 shadow-sm flex flex-col justify-between min-h-64 cursor-pointer"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      Topics
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold text-[#0a1b33]">
                      {unit._count.topics}
                    </h3>
                  </div>

                  <span className="text-2xl">📚</span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-500">
                  Add and manage topics with detailed study content.
                </p>
              </div>

              <p className="mt-5 text-sm font-bold text-blue-600">
                Manage Topics →
              </p>
            </Link>

            {/* Notes */}
            <Link
              href={`/admin/content/${subjectId}/units/${unitId}/notes`}
              className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200 shadow-sm flex flex-col justify-between min-h-64 cursor-pointer"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      Notes
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold text-[#0a1b33]">
                      {unit._count.notes}
                    </h3>
                  </div>

                  <span className="text-2xl">📝</span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-500">
                  Add notes, written content and study resources.
                </p>
              </div>

              <p className="mt-5 text-sm font-bold text-blue-600">
                Manage Notes →
              </p>
            </Link>

            {/* MCQs */}
            <Link
              href={`/admin/content/${subjectId}/units/${unitId}/mcqs`}
              className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200 shadow-sm flex flex-col justify-between min-h-64 cursor-pointer"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      MCQs
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold text-[#0a1b33]">
                      {unit._count.mcqs}
                    </h3>
                  </div>

                  <span className="text-2xl">✅</span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-500">
                  Add multiple-choice questions and explanations.
                </p>
              </div>

              <p className="mt-5 text-sm font-bold text-blue-600">
                Manage MCQs →
              </p>
            </Link>

            {/* PYQs */}
            <Link
              href={`/admin/content/${subjectId}/units/${unitId}/pyqs`}
              className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200 shadow-sm flex flex-col justify-between min-h-64 cursor-pointer"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      PYQs
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold text-[#0a1b33]">
                      {unit._count.pyqs}
                    </h3>
                  </div>

                  <span className="text-2xl">📄</span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-500">
                  Add and manage previous year questions.
                </p>
              </div>

              <p className="mt-5 text-sm font-bold text-blue-600">
                Manage PYQs →
              </p>
            </Link>
          </div>
        </div>

        {/* Unit Information */}
        <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Unit Information
          </p>

          <div className="mt-5 grid gap-6 sm:grid-cols-3 border-t border-slate-100 pt-5">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Subject
              </p>

              <p className="mt-1 font-bold text-[#0a1b33]">
                {unit.subject.code}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Unit Number
              </p>

              <p className="mt-1 font-bold text-[#0a1b33]">
                Unit {unit.number}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Total Content
              </p>

              <p className="mt-1 font-bold text-[#0a1b33]">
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