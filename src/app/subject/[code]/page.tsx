import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";

type SubjectPageProps = {
  params: Promise<{
    code: string;
  }>;
};

export default async function SubjectPage({
  params,
}: SubjectPageProps) {
  const { code } = await params;
  const subjectCode = decodeURIComponent(code);

  const subject = await prisma.subject.findUnique({
    where: {
      code: subjectCode,
    },
    include: {
      semester: true,
    },
  });

  if (!subject) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-5xl">
        <Link
          href={`/semester/${subject.semester.number}`}
          className="text-sm font-medium text-blue-400 hover:text-blue-300"
        >
          ← Back to {subject.semester.title}
        </Link>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-8">
          <p className="text-sm font-semibold text-blue-400">
            {subject.code}
          </p>

          <h1 className="mt-3 text-4xl font-bold">
            {subject.name}
          </h1>

          <p className="mt-3 text-slate-400">
            {subject.semester.title}
          </p>

          {subject.description && (
            <p className="mt-6 leading-7 text-slate-300">
              {subject.description}
            </p>
          )}
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-8">
          <h2 className="text-2xl font-bold">
            Study Content
          </h2>

          <p className="mt-3 text-slate-400">
            Units, topics, notes, MCQs and PYQs will be added here later.
          </p>
        </div>
      </div>
    </main>
  );
}