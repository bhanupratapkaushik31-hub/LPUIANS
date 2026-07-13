import Link from "next/link";
import { notFound } from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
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
              {unit.subject.code} · Unit {unit.number}
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              MCQ Practice
            </h1>

            <p className="mt-3 text-slate-400">
              Test your understanding of {unit.title} by
              answering the questions below.
            </p>
          </div>

          {/* MCQ Count */}
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Total Questions
            </p>

            <p className="mt-2 text-4xl font-bold">
              {unit.mcqs.length}
            </p>
          </div>

          {/* MCQ Practice */}
          {unit.mcqs.length > 0 && (
            <MCQPractice mcqs={unit.mcqs} />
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
                MCQs have not been added to this unit yet.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}