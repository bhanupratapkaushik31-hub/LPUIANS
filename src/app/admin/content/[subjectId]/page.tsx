import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import DeleteUnitButton from "@/components/DeleteUnitButton";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

type AdminSubjectContentPageProps = {
  params: Promise<{
    subjectId: string;
  }>;
};

export default async function AdminSubjectContentPage({
  params,
}: AdminSubjectContentPageProps) {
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

  // Get subject ID from URL
  const { subjectId } = await params;

  // Get subject and its units
  const subject = await prisma.subject.findUnique({
    where: {
      id: subjectId,
    },
    include: {
      semester: true,
      units: {
        orderBy: {
          number: "asc",
        },
      },
    },
  });

  if (!subject) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Back Button */}
        <Link
          href="/admin/content"
          className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
        >
          ← Back to Study Content
        </Link>

        {/* Header */}
        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-400">
              Semester {subject.semester.number}
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              {subject.code}
            </h1>

            <h2 className="mt-2 text-xl text-slate-300">
              {subject.name}
            </h2>

            <p className="mt-3 text-slate-400">
              Manage units and study content for this subject.
            </p>
          </div>

          {/* Add Unit Button */}
          <Link
            href={`/admin/content/${subject.id}/new`}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            + Add Unit
          </Link>
        </div>

        {/* Unit Count */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6">
          <p className="text-sm text-slate-400">
            Total Units
          </p>

          <p className="mt-2 text-4xl font-bold">
            {subject.units.length}
          </p>
        </div>

        {/* Units */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {subject.units.map((unit) => (
            <div
              key={unit.id}
              className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-blue-500/40 hover:bg-white/[0.07]"
            >
              <p className="text-sm font-semibold text-blue-400">
                Unit {unit.number}
              </p>

              <h3 className="mt-2 text-xl font-bold">
                {unit.title}
              </h3>

              {unit.description && (
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {unit.description}
                </p>
              )}

              {/* Unit Actions */}
              <div className="mt-auto flex flex-col gap-3 pt-6">
                {/* Manage Content */}
                <Link
                  href={`/admin/content/${subject.id}/units/${unit.id}`}
                  className="inline-flex items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-400 transition hover:bg-blue-500/20"
                >
                  Manage Content →
                </Link>

                {/* Edit Unit */}
                <Link
                  href={`/admin/content/${subject.id}/units/${unit.id}/edit`}
                  className="inline-flex items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-400 transition hover:bg-amber-500/20"
                >
                  Edit Unit
                </Link>

                {/* Delete Unit */}
                <DeleteUnitButton
                  subjectId={subject.id}
                  unitId={unit.id}
                  unitNumber={unit.number}
                />
              </div>
            </div>
          ))}
        </div>

        {/* No Units */}
        {subject.units.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
            <h2 className="text-xl font-bold">
              No Units Added
            </h2>

            <p className="mt-3 text-slate-400">
              Add the first unit for {subject.code}.
            </p>

            <Link
              href={`/admin/content/${subject.id}/new`}
              className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
            >
              + Add First Unit
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}