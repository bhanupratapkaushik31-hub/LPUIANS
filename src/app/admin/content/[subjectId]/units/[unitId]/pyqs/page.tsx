import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import DeletePYQButton from "@/components/DeletePYQButton";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

type PYQsPageProps = {
  params: Promise<{
    subjectId: string;
    unitId: string;
  }>;
};

export default async function PYQsPage({
  params,
}: PYQsPageProps) {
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

  // Get unit and PYQs
  const unit = await prisma.unit.findFirst({
    where: {
      id: unitId,
      subjectId,
    },
    include: {
      subject: true,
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

  if (!unit) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Back Button */}
        <Link
          href={`/admin/content/${subjectId}/units/${unitId}`}
          className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
        >
          ← Back to Unit Content
        </Link>

        {/* Header */}
        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-400">
              {unit.subject.code} · Unit {unit.number}
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Previous Year Questions
            </h1>

            <p className="mt-3 text-slate-400">
              Manage previous year questions and exam resources for{" "}
              {unit.title}.
            </p>
          </div>

          {/* Add PYQ Button */}
          <Link
            href={`/admin/content/${subjectId}/units/${unitId}/pyqs/new`}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            + Add PYQ
          </Link>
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
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {unit.pyqs.map((pyq) => (
              <div
                key={pyq.id}
                className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-blue-500/30 hover:bg-white/[0.07]"
              >
                {/* Year */}
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm font-semibold text-blue-400">
                    Previous Year Question
                  </p>

                  {pyq.year && (
                    <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
                      {pyq.year}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h2 className="mt-4 text-xl font-bold">
                  {pyq.title}
                </h2>

                {/* Description */}
                {pyq.description && (
                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    {pyq.description}
                  </p>
                )}

                {/* PYQ Actions */}
                <div className="mt-auto pt-6">
                  <div className="flex flex-col gap-3">
                    {/* File Link */}
                    {pyq.fileUrl ? (
                      <a
                        href={pyq.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-400 transition hover:bg-blue-500/20"
                      >
                        Open Question Paper ↗
                      </a>
                    ) : (
                      <p className="text-sm text-slate-500">
                        No file attached
                      </p>
                    )}

                    {/* Edit and Delete Buttons */}
                    <div className="flex flex-col gap-3 sm:flex-row">
                      {/* Edit PYQ Button */}
                      <Link
                        href={`/admin/content/${subjectId}/units/${unitId}/pyqs/${pyq.id}/edit`}
                        className="inline-flex flex-1 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-400 transition hover:bg-amber-500/20"
                      >
                        Edit
                      </Link>

                      {/* Delete PYQ Button */}
                      <DeletePYQButton
                        subjectId={subjectId}
                        unitId={unitId}
                        pyqId={pyq.id}
                        title={pyq.title}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No PYQs */}
        {unit.pyqs.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
            <h2 className="text-xl font-bold">
              No PYQs Added
            </h2>

            <p className="mt-3 text-slate-400">
              Add the first previous year question for Unit{" "}
              {unit.number}.
            </p>

            <Link
              href={`/admin/content/${subjectId}/units/${unitId}/pyqs/new`}
              className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
            >
              + Add First PYQ
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}