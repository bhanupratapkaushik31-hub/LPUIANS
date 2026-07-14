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
    <main className="min-h-screen bg-[#f9fafb] px-6 py-12 text-[#0a1b33]">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link
              href="/admin"
              className="text-sm font-semibold text-blue-600 transition hover:text-blue-500"
            >
              ← Back to Admin Dashboard
            </Link>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[#0a1b33]">
              Manage Subjects
            </h1>

            <p className="mt-3 text-slate-500 text-sm leading-relaxed">
              View and manage subjects for Semester 1 to Semester 4.
            </p>
          </div>

          {/* Add Subject Button */}
          <Link
            href="/admin/subjects/new"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 cursor-pointer shadow-sm"
          >
            + Add Subject
          </Link>
        </div>

        {/* Semesters and Subjects */}
        <div className="mt-12 space-y-10">
          {semesters.map((semester) => (
            <section
              key={semester.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              {/* Semester Header */}
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    Semester {semester.number}
                  </p>

                  <h2 className="mt-1 text-2xl font-bold text-[#0a1b33]">
                    {semester.title}
                  </h2>
                </div>

                <p className="text-sm font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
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
                    className="flex flex-col gap-4 rounded-xl border border-slate-200/80 bg-slate-50/40 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    {/* Subject Information */}
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                        {subject.code}
                      </p>

                      <h3 className="mt-1 text-lg font-bold text-[#0a1b33]">
                        {subject.name}
                      </h3>

                      {subject.description && (
                        <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                          {subject.description}
                        </p>
                      )}
                    </div>

                    {/* Subject Actions */}
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/subjects/${subject.id}/edit`}
                        className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700 transition hover:bg-blue-100/80 cursor-pointer shadow-sm"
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
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
                    <p className="text-slate-500 font-medium">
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
          <div className="mt-12 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
            <p className="text-slate-500 font-medium">
              No semesters found in the database.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}