import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export default async function AdminContentPage() {
  // Get session cookie
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  // Verify session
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

  // Get semesters with subjects and unit count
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
        include: {
          _count: {
            select: {
              units: true,
            },
          },
        },
      },
    },
  });

  return (
    <main className="min-h-screen bg-[#f9fafb] px-6 py-12 text-[#0a1b33]">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div>
          <Link
            href="/admin"
            className="text-sm font-semibold text-blue-600 transition hover:text-blue-500"
          >
            ← Back to Admin Dashboard
          </Link>

          <p className="mt-8 text-sm font-semibold uppercase tracking-wider text-blue-600">
            LPUIANS Administration
          </p>

          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#0a1b33]">
            Study Content
          </h1>

          <p className="mt-3 text-slate-500 text-sm leading-relaxed">
            Select a subject to manage its units and study content.
          </p>
        </div>

        {/* Semesters */}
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

              {/* Subject Cards */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {semester.subjects.map((subject) => (
                  <Link
                    key={subject.id}
                    href={`/admin/content/${subject.id}`}
                    className="group rounded-xl border border-slate-200/80 bg-slate-50/40 p-5 transition hover:border-blue-200 shadow-sm flex flex-col justify-between cursor-pointer hover:bg-white"
                  >
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                        {subject.code}
                      </p>

                      <h3 className="mt-2 text-lg font-bold text-[#0a1b33] transition group-hover:text-blue-600">
                        {subject.name}
                      </h3>

                      <p className="mt-4 text-sm text-slate-500 font-medium">
                        {subject._count.units}{" "}
                        {subject._count.units === 1
                          ? "Unit"
                          : "Units"}
                      </p>
                    </div>

                    <p className="mt-5 text-sm font-bold text-blue-600">
                      Manage Content →
                    </p>
                  </Link>
                ))}
              </div>

              {/* No Subjects */}
              {semester.subjects.length === 0 && (
                <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
                  <p className="text-slate-500 font-medium">
                    No subjects found in this semester.
                  </p>
                </div>
              )}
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