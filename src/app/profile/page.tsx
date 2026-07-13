import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export default async function ProfilePage() {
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

  // Get current user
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
      createdAt: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  // Get Semester 1 to Semester 4 with all topic IDs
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
        include: {
          units: {
            include: {
              topics: {
                select: {
                  id: true,
                },
              },
            },
          },
        },
      },
    },
  });

  // Get all topic IDs from Semester 1 to Semester 4
  const allTopicIds = semesters.flatMap((semester) =>
    semester.subjects.flatMap((subject) =>
      subject.units.flatMap((unit) =>
        unit.topics.map((topic) => topic.id)
      )
    )
  );

  // Get completed topics for current user
  const completedProgress =
    allTopicIds.length > 0
      ? await prisma.topicProgress.findMany({
          where: {
            userId: session.userId,
            completed: true,
            topicId: {
              in: allTopicIds,
            },
          },
          select: {
            topicId: true,
          },
        })
      : [];

  // Create completed topic ID set
  const completedTopicIds = new Set(
    completedProgress.map((progress) => progress.topicId)
  );

  // Calculate overall progress
  const totalTopics = allTopicIds.length;
  const completedTopics = completedTopicIds.size;
  const remainingTopics = Math.max(
    totalTopics - completedTopics,
    0
  );

  const overallProgress =
    totalTopics > 0
      ? Math.round((completedTopics / totalTopics) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Student Navigation */}
      <StudentNavbar />

      {/* Main Content */}
      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl">
          {/* Page Header */}
          <div>
            <p className="text-sm font-semibold text-blue-400">
              My Account
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Student Profile
            </h1>

            <p className="mt-3 text-slate-400">
              View your account, academic information and
              learning progress.
            </p>
          </div>

          {/* Profile Header Card */}
          <section className="mt-10 overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-600/15 via-white/5 to-transparent p-7 sm:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              {/* User Information */}
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                {/* Avatar */}
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-3xl font-bold text-white">
                  {user.fullName.charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-blue-400">
                    {user.role === "ADMIN"
                      ? "Administrator"
                      : "Student"}
                  </p>

                  <h2 className="mt-2 text-3xl font-bold">
                    {user.fullName}
                  </h2>

                  <p className="mt-2 text-slate-400">
                    Registration No. {user.registrationNumber}
                  </p>
                </div>
              </div>

              {/* Overall Progress */}
              <div className="shrink-0 rounded-2xl border border-white/10 bg-slate-950/40 px-6 py-5">
                <p className="text-sm text-slate-400">
                  Overall Progress
                </p>

                <p className="mt-2 text-4xl font-bold text-blue-400">
                  {overallProgress}%
                </p>
              </div>
            </div>
          </section>

          {/* Learning Progress */}
          <section className="mt-10 rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-400">
                  Learning Progress
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  Your Study Progress
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Track your completed topics across all
                  available semesters.
                </p>
              </div>

              <p className="text-5xl font-bold text-blue-400">
                {overallProgress}%
              </p>
            </div>

            {/* Overall Progress Bar */}
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-slate-300">
                  Overall Topic Progress
                </p>

                <p className="text-sm font-semibold text-blue-400">
                  {completedTopics} / {totalTopics}
                </p>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-blue-500 transition-all duration-500"
                  style={{
                    width: `${overallProgress}%`,
                  }}
                />
              </div>

              {overallProgress === 100 && totalTopics > 0 && (
                <p className="mt-4 text-sm font-semibold text-green-400">
                  🎉 Amazing! You have completed all available
                  topics.
                </p>
              )}
            </div>

            {/* Progress Statistics */}
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {/* Total Topics */}
              <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5">
                <p className="text-sm text-slate-500">
                  Total Topics
                </p>

                <p className="mt-2 text-3xl font-bold">
                  {totalTopics}
                </p>
              </div>

              {/* Completed Topics */}
              <div className="rounded-2xl border border-green-500/10 bg-green-500/[0.04] p-5">
                <p className="text-sm text-slate-500">
                  Completed
                </p>

                <p className="mt-2 text-3xl font-bold text-green-400">
                  {completedTopics}
                </p>
              </div>

              {/* Remaining Topics */}
              <div className="rounded-2xl border border-blue-500/10 bg-blue-500/[0.04] p-5">
                <p className="text-sm text-slate-500">
                  Remaining
                </p>

                <p className="mt-2 text-3xl font-bold text-blue-400">
                  {remainingTopics}
                </p>
              </div>
            </div>
          </section>

          {/* Semester Progress */}
          <section className="mt-10">
            <div>
              <p className="text-sm font-semibold text-blue-400">
                Academic Progress
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Semester-wise Progress
              </h2>

              <p className="mt-3 text-sm text-slate-400">
                View your topic completion progress for each
                semester.
              </p>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {semesters.map((semester) => {
                // Get topic IDs for this semester
                const semesterTopicIds =
                  semester.subjects.flatMap((subject) =>
                    subject.units.flatMap((unit) =>
                      unit.topics.map((topic) => topic.id)
                    )
                  );

                // Count completed topics
                const completedSemesterTopics =
                  semesterTopicIds.filter((topicId) =>
                    completedTopicIds.has(topicId)
                  ).length;

                const totalSemesterTopics =
                  semesterTopicIds.length;

                // Calculate semester percentage
                const semesterProgress =
                  totalSemesterTopics > 0
                    ? Math.round(
                        (completedSemesterTopics /
                          totalSemesterTopics) *
                          100
                      )
                    : 0;

                return (
                  <Link
                    key={semester.id}
                    href={`/semester/${semester.number}`}
                    className="group rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-blue-500/50 hover:bg-white/[0.08]"
                  >
                    {/* Semester Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-blue-400">
                          Semester {semester.number}
                        </p>

                        <h3 className="mt-2 text-xl font-bold transition group-hover:text-blue-400">
                          {semester.title}
                        </h3>
                      </div>

                      <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
                        {semesterProgress}%
                      </span>
                    </div>

                    {/* Semester Progress */}
                    <div className="mt-6">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-xs text-slate-500">
                          Topic Progress
                        </p>

                        <p className="text-xs font-semibold text-slate-400">
                          {completedSemesterTopics} /{" "}
                          {totalSemesterTopics}
                        </p>
                      </div>

                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-blue-500 transition-all duration-500"
                          style={{
                            width: `${semesterProgress}%`,
                          }}
                        />
                      </div>
                    </div>

                    <p className="mt-5 text-sm font-semibold text-blue-400">
                      View Semester →
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Account Information */}
          <section className="mt-12">
            <div>
              <p className="text-sm font-semibold text-blue-400">
                Account Details
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Your Information
              </h2>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {/* Full Name */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-xl">
                    👤
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Full Name
                    </p>

                    <p className="mt-2 font-semibold text-slate-200">
                      {user.fullName}
                    </p>
                  </div>
                </div>
              </div>

              {/* Registration Number */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-xl">
                    🎓
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm text-slate-500">
                      Registration Number
                    </p>

                    <p className="mt-2 break-all font-semibold text-slate-200">
                      {user.registrationNumber}
                    </p>
                  </div>
                </div>
              </div>

              {/* Section */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-xl">
                    👥
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Section
                    </p>

                    <p className="mt-2 font-semibold text-slate-200">
                      {user.section}
                    </p>
                  </div>
                </div>
              </div>

              {/* Admission Year */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-xl">
                    📅
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Admission Year
                    </p>

                    <p className="mt-2 font-semibold text-slate-200">
                      {user.admissionYear}
                    </p>
                  </div>
                </div>
              </div>

              {/* Account Role */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-xl">
                    🛡️
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Account Role
                    </p>

                    <p className="mt-2 font-semibold text-slate-200">
                      {user.role === "ADMIN"
                        ? "Administrator"
                        : "Student"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Member Since */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-xl">
                    ✨
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Member Since
                    </p>

                    <p className="mt-2 font-semibold text-slate-200">
                      {user.createdAt.toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Security Section */}
          <section className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <p className="text-sm font-semibold text-blue-400">
              Account Security
            </p>

            <h2 className="mt-2 text-xl font-bold">
              Keep your account secure
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
              Never share your login credentials or session
              information with anyone.
            </p>

            {/* Change Password Button */}
            <div className="mt-6">
              <Link
                href="/profile/change-password"
                className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                Change Password →
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}