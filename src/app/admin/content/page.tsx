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
    <main className="min-h-screen px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div>
          <Link
            href="/admin"
            className="text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300 flex items-center gap-1.5"
          >
            ← Back to Admin Dashboard
          </Link>

          <p className="mt-8 text-xs font-bold uppercase tracking-wider text-blue-400">
            LPUIANS Administration
          </p>

          <h1 className="mt-2 text-4xl font-black text-white">
            Study Content
          </h1>

          <p className="mt-3 text-slate-400 text-sm leading-relaxed">
            Select a subject to manage its units and study content.
          </p>
        </div>

        {/* Semesters */}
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

              {/* Subject Cards */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {semester.subjects.map((subject) => (
                  <Link
                    key={subject.id}
                    href={`/admin/content/${subject.id}`}
                    className="group rounded-xl border border-white/5 bg-white/[0.03] p-5 transition hover:border-blue-500/30 shadow-2xl flex flex-col justify-between cursor-pointer hover:bg-white/[0.06] arch-card-interactive"
                  >
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
                        {subject.code}
                      </p>

                      <h3 className="mt-2 text-lg font-bold text-white transition group-hover:text-blue-400">
                        {subject.name}
                      </h3>

                      <p className="mt-4 text-xs text-slate-400 font-semibold">
                        {subject._count.units}{" "}
                        {subject._count.units === 1
                          ? "Unit"
                          : "Units"}
                      </p>
                    </div>

                    <p className="mt-5 text-xs font-bold uppercase tracking-wider text-blue-400">
                      Manage Content →
                    </p>
                  </Link>
                ))}
              </div>

              {/* No Subjects */}
              {semester.subjects.length === 0 && (
                <div className="mt-6 rounded-xl border border-dashed border-white/10 bg-white/5 p-6 text-center">
                  <p className="text-slate-400 font-semibold">
                    No subjects found in this semester.
                  </p>
                </div>
              )}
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