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
    <main className="min-h-screen px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Back Button */}
        <Link
          href="/admin/content"
          className="text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300 flex items-center gap-1.5"
        >
          ← Back to Study Content
        </Link>

        {/* Header */}
        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
              Semester {subject.semester.number}
            </p>

            <h1 className="mt-2 text-4xl font-black text-white">
              {subject.code}
            </h1>

            <h2 className="mt-2 text-xl font-medium text-slate-300">
              {subject.name}
            </h2>

            <p className="mt-3 text-slate-400 text-sm leading-relaxed">
              Manage units and study content for this subject.
            </p>
          </div>

          {/* Add Unit Button */}
          <Link
            href={`/admin/content/${subject.id}/new`}
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-500 cursor-pointer shadow-md"
          >
            + Add Unit
          </Link>
        </div>

        {/* Unit Count */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#0B1220]/60 p-6 shadow-2xl backdrop-blur-xl">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Total Units
          </p>

          <p className="mt-2 text-4xl font-black text-blue-400">
            {subject.units.length}
          </p>
        </div>

        {/* Units */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {subject.units.map((unit) => (
            <div
              key={unit.id}
              className="flex flex-col rounded-2xl border border-white/5 bg-white/[0.03] p-6 transition hover:border-blue-500/30 shadow-2xl hover:bg-white/[0.06] arch-card-interactive"
            >
              <div className="flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
                  Unit {unit.number}
                </p>

                <h3 className="mt-2 text-xl font-bold text-white">
                  {unit.title}
                </h3>

                {unit.description && (
                  <p className="mt-3 text-xs leading-relaxed text-slate-400">
                    {unit.description}
                  </p>
                )}
              </div>

              {/* Unit Actions */}
              <div className="mt-8 flex flex-col gap-3 pt-6 border-t border-white/5">
                {/* Manage Content */}
                <Link
                  href={`/admin/content/${subject.id}/units/${unit.id}`}
                  className="inline-flex items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:bg-blue-500/25 cursor-pointer shadow-md text-center"
                >
                  Manage Content →
                </Link>

                {/* Edit Unit */}
                <Link
                  href={`/admin/content/${subject.id}/units/${unit.id}/edit`}
                  className="inline-flex items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-amber-400 transition hover:bg-amber-500/25 cursor-pointer shadow-md text-center"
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
          <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/5 p-10 text-center">
            <h2 className="text-xl font-bold text-white">
              No Units Added
            </h2>

            <p className="mt-3 text-slate-400 text-sm">
              Add the first unit for {subject.code}.
            </p>

            <Link
              href={`/admin/content/${subject.id}/new`}
              className="mt-6 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-blue-500 shadow-md cursor-pointer"
            >
              + Add First Unit
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}