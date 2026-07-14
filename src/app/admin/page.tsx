import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export default async function AdminPage() {
  // Get session cookie
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  // Not logged in
  if (!sessionToken) {
    redirect("/login");
  }

  // Verify session
  const session = await verifySessionToken(sessionToken);

  if (!session) {
    redirect("/login");
  }

  // Get logged-in user
  const user = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      fullName: true,
      registrationNumber: true,
      role: true,
    },
  });

  // User not found
  if (!user) {
    redirect("/login");
  }

  // Only ADMIN can access this page
  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Dashboard statistics
  const [userCount, semesterCount, subjectCount, announcementCount] = await Promise.all([
    prisma.user.count(),
    prisma.semester.count(),
    prisma.subject.count(),
    prisma.announcement.count(),
  ]);

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-400">
              LPUIANS Administration
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Admin Dashboard
            </h1>

            <p className="mt-3 text-slate-400">
              Welcome, {user.fullName}. Manage the LPUIANS platform here.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="rounded-lg border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold transition hover:bg-white/10"
          >
            ← User Dashboard
          </Link>
        </div>

        {/* Statistics */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 p-6 glass-panel">
            <p className="text-sm text-slate-400">
              Total Users
            </p>

            <p className="mt-3 text-4xl font-bold">
              {userCount}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 p-6 glass-panel">
            <p className="text-sm text-slate-400">
              Total Semesters
            </p>

            <p className="mt-3 text-4xl font-bold">
              {semesterCount}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 p-6 glass-panel">
            <p className="text-sm text-slate-400">
              Total Subjects
            </p>

            <p className="mt-3 text-4xl font-bold">
              {subjectCount}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 p-6 glass-panel">
            <p className="text-sm text-slate-400">
              Total Announcements
            </p>

            <p className="mt-3 text-4xl font-bold">
              {announcementCount}
            </p>
          </div>
        </div>

        {/* Management Section */}
        <section className="mt-12">
          <p className="text-sm font-semibold text-blue-400">
            Management
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            Manage Platform
          </h2>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {/* Subjects */}
            <Link
              href="/admin/subjects"
              className="group rounded-2xl border border-white/10 p-6 transition glass-panel-interactive"
            >
              <h3 className="text-xl font-bold transition group-hover:text-blue-400">
                Subjects
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Add and manage subjects for Semester 1 to Semester 4.
              </p>

              <p className="mt-6 text-sm font-semibold text-blue-400">
                Manage Subjects →
              </p>
            </Link>

            {/* Study Content */}
            <Link
              href="/admin/content"
              className="group rounded-2xl border border-white/10 p-6 transition glass-panel-interactive"
            >
              <h3 className="text-xl font-bold transition group-hover:text-blue-400">
                Study Content
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Manage units, topics, notes, MCQs and PYQs for all subjects.
              </p>

              <p className="mt-6 text-sm font-semibold text-blue-400">
                Manage Content →
              </p>
            </Link>

            {/* Users */}
            <Link
              href="/admin/users"
              className="group rounded-2xl border border-white/10 p-6 transition glass-panel-interactive"
            >
              <h3 className="text-xl font-bold transition group-hover:text-blue-400">
                Users
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                View registered users and manage platform access.
              </p>

              <p className="mt-6 text-sm font-semibold text-blue-400">
                Manage Users →
              </p>
            </Link>

            {/* Announcements */}
            <Link
              href="/admin/announcements"
              className="group rounded-2xl border border-white/10 p-6 transition glass-panel-interactive"
            >
              <h3 className="text-xl font-bold transition group-hover:text-blue-400">
                Announcements
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-400">
                Publish and delete global announcements for students.
              </p>

              <p className="mt-6 text-sm font-semibold text-blue-400">
                Manage Notices →
              </p>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}