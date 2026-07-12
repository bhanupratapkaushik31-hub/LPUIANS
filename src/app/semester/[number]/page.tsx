import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";

type SemesterPageProps = {
  params: Promise<{
    number: string;
  }>;
};

export default async function SemesterPage({
  params,
}: SemesterPageProps) {
  const { number } = await params;
  const semesterNumber = Number(number);

  // Allow only Semester 1 to Semester 4
  if (
    !Number.isInteger(semesterNumber) ||
    semesterNumber < 1 ||
    semesterNumber > 4
  ) {
    notFound();
  }

  // Get semester and its subjects from database
  const semester = await prisma.semester.findUnique({
    where: {
      number: semesterNumber,
    },
    include: {
      subjects: {
        orderBy: {
          code: "asc",
        },
      },
    },
  });

  // If semester does not exist
  if (!semester) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Back Button */}
        <Link
          href="/dashboard"
          className="text-sm font-medium text-blue-400 hover:text-blue-300"
        >
          ← Back to Dashboard
        </Link>

        {/* Semester Header */}
        <div className="mt-8">
          <p className="text-sm font-medium text-blue-400">
            LPUIANS
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            {semester.title}
          </h1>

          <p className="mt-3 text-slate-400">
            Select a subject to start learning.
          </p>
        </div>

        {/* Subject Cards */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {semester.subjects.map((subject) => (
            <Link
              key={subject.id}
              href={`/subject/${encodeURIComponent(subject.code)}`}
              className="group rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-blue-500/50 hover:bg-white/10"
            >
              {/* Subject Code */}
              <p className="text-sm font-semibold text-blue-400">
                {subject.code}
              </p>

              {/* Subject Name */}
              <h2 className="mt-2 text-xl font-bold transition group-hover:text-blue-400">
                {subject.name}
              </h2>

              {/* Subject Description */}
              {subject.description && (
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {subject.description}
                </p>
              )}

              {/* Open Subject */}
              <p className="mt-5 text-sm font-medium text-blue-400">
                Open Subject →
              </p>
            </Link>
          ))}
        </div>

        {/* No Subjects */}
        {semester.subjects.length === 0 && (
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
            <p className="text-slate-400">
              No subjects have been added to this semester yet.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}