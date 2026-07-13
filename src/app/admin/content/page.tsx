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
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div>
          <Link
            href="/admin"
            className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
          >
            ← Back to Admin Dashboard
          </Link>

          <p className="mt-8 text-sm font-semibold text-blue-400">
            LPUIANS Administration
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Study Content
          </h1>

          <p className="mt-3 text-slate-400">
            Select a subject to manage its units and study content.
          </p>
        </div>

        {/* Semesters */}
        <div className="mt-12 space-y-10">
          {semesters.map((semester) => (
            <section
              key={semester.id}
              className="rounded-2xl border border-white/10 bg-white/5 p-6"
            >
              {/* Semester Header */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-blue-400">
                    Semester {semester.number}
                  </p>

                  <h2 className="mt-1 text-2xl font-bold">
                    {semester.title}
                  </h2>
                </div>

                <p className="text-sm text-slate-400">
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
                    className="group rounded-xl border border-white/10 bg-slate-950/50 p-5 transition hover:-translate-y-1 hover:border-blue-500/50 hover:bg-slate-900"
                  >
                    <p className="text-sm font-semibold text-blue-400">
                      {subject.code}
                    </p>

                    <h3 className="mt-2 text-lg font-bold transition group-hover:text-blue-400">
                      {subject.name}
                    </h3>

                    <p className="mt-4 text-sm text-slate-400">
                      {subject._count.units}{" "}
                      {subject._count.units === 1
                        ? "Unit"
                        : "Units"}
                    </p>

                    <p className="mt-5 text-sm font-semibold text-blue-400">
                      Manage Content →
                    </p>
                  </Link>
                ))}
              </div>

              {/* No Subjects */}
              {semester.subjects.length === 0 && (
                <div className="mt-6 rounded-xl border border-dashed border-white/10 p-6 text-center">
                  <p className="text-slate-500">
                    No subjects found in this semester.
                  </p>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* No Semesters */}
        {semesters.length === 0 && (
          <div className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
            <p className="text-slate-400">
              No semesters found in the database.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}