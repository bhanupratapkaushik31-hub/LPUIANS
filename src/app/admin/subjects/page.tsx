import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import DeleteSubjectButton from "@/components/DeleteSubjectButton";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export default async function AdminSubjectsPage() {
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
  const user = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      role: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Get Semester 1 to Semester 4 with subjects
  const semesters = await prisma.semester.findMany({
    where: {
      number: {
        in: [1, 2, 3, 4],
      },
    },
    orderBy: {
      number: "asc",
    },
    include: {
      subjects: {
        orderBy: {
          code: "asc",
        },
      },
    },
  });

  return (
    <main className="min-h-screen px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link
              href="/admin"
              className="text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300 flex items-center gap-1.5"
            >
              ← Back to Admin Dashboard
            </Link>

            <h1 className="mt-6 text-4xl font-black text-white">
              Manage Subjects
            </h1>

            <p className="mt-3 text-slate-400 text-sm leading-relaxed">
              View and manage subjects for Semester 1 to Semester 4.
            </p>
          </div>

          {/* Add Subject Button */}
          <Link
            href="/admin/subjects/new"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-500 cursor-pointer shadow-md"
          >
            + Add Subject
          </Link>
        </div>

        {/* Semesters and Subjects */}
        <div className="mt-12 space-y-10">
          {semesters.map((semester) => (
            <section
              key={semester.id}
              className="rounded-2xl border border-white/10 bg-[#0B1220]/60 p-6 shadow-2xl backdrop-blur-xl"
            >
              {/* Semester Header */}
              <div className="flex items-center justify-between gap-4 border-b border-white/5 pb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
                    Semester {semester.number}
                  </p>

                  <h2 className="mt-1 text-2xl font-bold text-white">
                    {semester.title}
                  </h2>
                </div>

                <p className="text-xs font-bold text-slate-300 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
                  {semester.subjects.length}{" "}
                  {semester.subjects.length === 1
                    ? "Subject"
                    : "Subjects"}
                </p>
              </div>

              {/* Subject List */}
              <div className="mt-6 grid gap-4">
                {semester.subjects.map((subject) => (
                  <div
                    key={subject.id}
                    className="flex flex-col gap-4 rounded-xl border border-white/5 bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between hover:border-white/10 transition"
                  >
                    {/* Subject Information */}
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
                        {subject.code}
                      </p>

                      <h3 className="mt-1 text-lg font-bold text-white">
                        {subject.name}
                      </h3>

                      {subject.description && (
                        <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                          {subject.description}
                        </p>
                      )}
                    </div>

                    {/* Subject Actions */}
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/subjects/${subject.id}/edit`}
                        className="rounded-xl border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-xs font-bold text-blue-400 transition hover:bg-blue-500/20 cursor-pointer shadow-md"
                      >
                        Edit
                      </Link>

                      <DeleteSubjectButton
                        subjectId={subject.id}
                        subjectCode={subject.code}
                      />
                    </div>
                  </div>
                ))}

                {/* No Subjects */}
                {semester.subjects.length === 0 && (
                  <div className="rounded-xl border border-dashed border-white/10 bg-white/5 p-6 text-center">
                    <p className="text-slate-400 font-semibold">
                      No subjects found.
                    </p>
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>

        {/* No Semesters */}
        {semesters.length === 0 && (
          <div className="mt-12 rounded-2xl border border-dashed border-white/10 bg-white/5 p-8 text-center">
            <p className="text-slate-400 font-semibold">
              No semesters found in the database.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}