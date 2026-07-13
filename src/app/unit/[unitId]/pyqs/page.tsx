import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";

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

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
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
            Previous Year Questions
          </h1>

          <p className="mt-3 text-slate-400">
            Practice previous year questions and access exam
            resources for {unit.title}.
          </p>
        </div>

        {/* PYQ Count */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6">
          <p className="text-sm text-slate-400">
            Total PYQs
          </p>

          <p className="mt-2 text-4xl font-bold">
            {unit.pyqs.length}
          </p>
        </div>

        {/* PYQ List */}
        {unit.pyqs.length > 0 && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {unit.pyqs.map((pyq) => (
              <article
                key={pyq.id}
                className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-blue-500/30 hover:bg-white/[0.07] sm:p-7"
              >
                {/* PYQ Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/10 text-2xl">
                    📄
                  </div>

                  {pyq.year && (
                    <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
                      {pyq.year}
                    </span>
                  )}
                </div>

                {/* PYQ Information */}
                <div className="mt-5">
                  <p className="text-sm font-semibold text-blue-400">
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

                {/* Resource Button */}
                <div className="mt-auto pt-6">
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
                        Question paper file is not available.
                      </p>
                    </div>
                  )}
                </div>
              </article>
            ))}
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
              Previous year questions have not been added to
              this unit yet.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}