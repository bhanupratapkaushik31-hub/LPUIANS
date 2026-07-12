import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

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

  // Get all semesters with subjects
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
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link
              href="/admin"
              className="text-sm font-medium text-blue-400 hover:text-blue-300"
            >
              ← Back to Admin Dashboard
            </Link>

            <h1 className="mt-6 text-4xl font-bold">
              Manage Subjects
            </h1>

            <p className="mt-3 text-slate-400">
              View and manage subjects for Semester 1 to Semester 4.
            </p>
          </div>

          <Link
  href="/admin/subjects/new"
  className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
>
  + Add Subject
</Link>
        </div>

        {/* Semesters and Subjects */}
        <div className="mt-12 space-y-10">
          {semesters.map((semester) => (
            <section
              key={semester.id}
              className="rounded-2xl border border-white/10 bg-white/5 p-6"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-blue-400">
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

              <div className="mt-6 grid gap-4">
                {semester.subjects.map((subject) => (
                  <div
                    key={subject.id}
                    className="flex flex-col gap-4 rounded-xl border border-white/10 bg-slate-950/50 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-blue-400">
                        {subject.code}
                      </p>

                      <h3 className="mt-1 text-lg font-semibold">
                        {subject.name}
                      </h3>
                    </div>

                    <p className="text-sm text-slate-500">
                      Edit / Delete — Coming Next
                    </p>
                  </div>
                ))}

                {semester.subjects.length === 0 && (
                  <p className="py-6 text-center text-slate-500">
                    No subjects found.
                  </p>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}