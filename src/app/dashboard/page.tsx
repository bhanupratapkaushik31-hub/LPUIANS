import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import LogoutButton from "@/components/LogoutButton";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export default async function DashboardPage() {
  // Get session cookie
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  // Verify logged-in user
  const session = await verifySessionToken(sessionToken);

  if (!session) {
    redirect("/login");
  }

  // Get user information
  const user = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      fullName: true,
      registrationNumber: true,
      section: true,
      admissionYear: true,
      role: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  // Get Semester 1 to Semester 4 from database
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
      _count: {
        select: {
          subjects: true,
        },
      },
    },
  });

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Dashboard Header */}
        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-400">
              LPUIANS Dashboard
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Welcome, {user.fullName} 👋
            </h1>

            <p className="mt-3 text-slate-400">
              Continue your learning journey.
            </p>
          </div>

          {/* Dashboard Actions */}
          <div className="flex items-center gap-3">
            {/* Only ADMIN users can see this button */}
            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                Admin Panel
              </Link>
            )}

            <LogoutButton />
          </div>
        </div>

        {/* User Information */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Registration Number
            </p>

            <p className="mt-2 text-lg font-semibold">
              {user.registrationNumber}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Section
            </p>

            <p className="mt-2 text-lg font-semibold">
              {user.section}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Admission Year
            </p>

            <p className="mt-2 text-lg font-semibold">
              {user.admissionYear}
            </p>
          </div>
        </div>

        {/* Semester Section */}
        <section className="mt-12">
          <div>
            <p className="text-sm font-medium text-blue-400">
              Your Learning
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              Choose a Semester
            </h2>

            <p className="mt-3 text-slate-400">
              Select a semester to view its subjects.
            </p>
          </div>

          {/* Semester Cards */}
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {semesters.map((semester) => (
              <Link
                key={semester.id}
                href={`/semester/${semester.number}`}
                className="group rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-blue-500/50 hover:bg-white/10"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/20 text-xl font-bold text-blue-400">
                  {semester.number}
                </div>

                <h3 className="mt-5 text-xl font-bold transition group-hover:text-blue-400">
                  {semester.title}
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  {semester._count.subjects}{" "}
                  {semester._count.subjects === 1
                    ? "Subject"
                    : "Subjects"}
                </p>

                <p className="mt-5 text-sm font-medium text-blue-400">
                  View Subjects →
                </p>
              </Link>
            ))}
          </div>

          {/* No Semesters */}
          {semesters.length === 0 && (
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
              <p className="text-slate-400">
                No semesters found in the database.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}