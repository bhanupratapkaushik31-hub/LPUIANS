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
    <main className="min-h-screen bg-[#f9fafb] px-6 py-12 text-[#0a1b33]">
      <div className="mx-auto max-w-6xl">
        {/* Back Button */}
        <Link
          href="/admin/content"
          className="text-sm font-semibold text-blue-600 transition hover:text-blue-500"
        >
          ← Back to Study Content
        </Link>

        {/* Header */}
        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Semester {subject.semester.number}
            </p>

            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#0a1b33]">
              {subject.code}
            </h1>

            <h2 className="mt-2 text-xl font-bold text-slate-700">
              {subject.name}
            </h2>

            <p className="mt-3 text-slate-500 text-sm leading-relaxed">
              Manage units and study content for this subject.
            </p>
          </div>

          {/* Add Unit Button */}
          <Link
            href={`/admin/content/${subject.id}/new`}
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 cursor-pointer shadow-sm"
          >
            + Add Unit
          </Link>
        </div>

        {/* Unit Count */}
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">
            Total Units
          </p>

          <p className="mt-2 text-4xl font-extrabold text-blue-600">
            {subject.units.length}
          </p>
        </div>

        {/* Units */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {subject.units.map((unit) => (
            <div
              key={unit.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200 shadow-sm"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Unit {unit.number}
                </p>

                <h3 className="mt-2 text-xl font-bold text-[#0a1b33]">
                  {unit.title}
                </h3>

                {unit.description && (
                  <p className="mt-3 text-sm leading-relaxed text-slate-500">
                    {unit.description}
                  </p>
                )}
              </div>

              {/* Unit Actions */}
              <div className="mt-8 flex flex-col gap-3 pt-6 border-t border-slate-100">
                {/* Manage Content */}
                <Link
                  href={`/admin/content/${subject.id}/units/${unit.id}`}
                  className="inline-flex items-center justify-center rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100/80 cursor-pointer shadow-sm text-center"
                >
                  Manage Content →
                </Link>

                {/* Edit Unit */}
                <Link
                  href={`/admin/content/${subject.id}/units/${unit.id}/edit`}
                  className="inline-flex items-center justify-center rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-700 transition hover:bg-amber-100/80 cursor-pointer shadow-sm text-center"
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
          <div className="mt-8 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center">
            <h2 className="text-xl font-bold text-[#0a1b33]">
              No Units Added
            </h2>

            <p className="mt-3 text-slate-500">
              Add the first unit for {subject.code}.
            </p>

            <Link
              href={`/admin/content/${subject.id}/new`}
              className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 shadow-sm cursor-pointer"
            >
              + Add First Unit
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}