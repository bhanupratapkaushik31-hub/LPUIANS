import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export default async function ProfilePage() {
  // -----------------------------------
  // AUTHENTICATION
  // -----------------------------------

  const cookieStore = await cookies();
  const sessionToken =
    cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session =
    await verifySessionToken(sessionToken);

  if (!session) {
    redirect("/login");
  }

  // -----------------------------------
  // GET CURRENT USER
  // -----------------------------------

  const user = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      fullName: true,
      registrationNumber: true,
      section: true,
      admissionYear: true,
      mobileNumber: true,
      role: true,
      createdAt: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  // -----------------------------------
  // GET SEMESTER CONTENT
  // -----------------------------------

  const semesters =
    await prisma.semester.findMany({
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
            units: {
              orderBy: {
                number: "asc",
              },
              include: {
                topics: {
                  select: {
                    id: true,
                  },
                },
                notes: {
                  select: {
                    id: true,
                  },
                },
                mcqs: {
                  select: {
                    id: true,
                  },
                },
                pyqs: {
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

  // -----------------------------------
  // GET ALL RESOURCE IDS
  // -----------------------------------

  const allTopicIds =
    semesters.flatMap((semester) =>
      semester.subjects.flatMap((subject) =>
        subject.units.flatMap((unit) =>
          unit.topics.map((topic) => topic.id)
        )
      )
    );

  const allNoteIds =
    semesters.flatMap((semester) =>
      semester.subjects.flatMap((subject) =>
        subject.units.flatMap((unit) =>
          unit.notes.map((note) => note.id)
        )
      )
    );

  const allMcqIds =
    semesters.flatMap((semester) =>
      semester.subjects.flatMap((subject) =>
        subject.units.flatMap((unit) =>
          unit.mcqs.map((mcq) => mcq.id)
        )
      )
    );

  const allPyqIds =
    semesters.flatMap((semester) =>
      semester.subjects.flatMap((subject) =>
        subject.units.flatMap((unit) =>
          unit.pyqs.map((pyq) => pyq.id)
        )
      )
    );

  // -----------------------------------
  // GET USER PROGRESS
  // -----------------------------------

  const [
    completedTopicProgress,
    completedNoteProgress,
    attemptedMcqProgress,
    completedPyqProgress,
  ] = await Promise.all([
    allTopicIds.length > 0
      ? prisma.topicProgress.findMany({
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
      : Promise.resolve([]),

    allNoteIds.length > 0
      ? prisma.noteProgress.findMany({
          where: {
            userId: session.userId,
            completed: true,
            noteId: {
              in: allNoteIds,
            },
          },
          select: {
            noteId: true,
          },
        })
      : Promise.resolve([]),

    allMcqIds.length > 0
      ? prisma.mCQProgress.findMany({
          where: {
            userId: session.userId,
            attempted: true,
            mcqId: {
              in: allMcqIds,
            },
          },
          select: {
            mcqId: true,
          },
        })
      : Promise.resolve([]),

    allPyqIds.length > 0
      ? prisma.pYQProgress.findMany({
          where: {
            userId: session.userId,
            completed: true,
            pyqId: {
              in: allPyqIds,
            },
          },
          select: {
            pyqId: true,
          },
        })
      : Promise.resolve([]),
  ]);

  // -----------------------------------
  // CREATE COMPLETED ID SETS
  // -----------------------------------

  const completedTopicIds = new Set(
    completedTopicProgress.map(
      (progress) => progress.topicId
    )
  );

  const completedNoteIds = new Set(
    completedNoteProgress.map(
      (progress) => progress.noteId
    )
  );

  const attemptedMcqIds = new Set(
    attemptedMcqProgress.map(
      (progress) => progress.mcqId
    )
  );

  const completedPyqIds = new Set(
    completedPyqProgress.map(
      (progress) => progress.pyqId
    )
  );

  // -----------------------------------
  // OVERALL RESOURCE STATISTICS
  // -----------------------------------

  const totalTopics = allTopicIds.length;
  const totalNotes = allNoteIds.length;
  const totalMcqs = allMcqIds.length;
  const totalPyqs = allPyqIds.length;

  const completedTopics =
    completedTopicIds.size;

  const completedNotes =
    completedNoteIds.size;

  const completedMcqs =
    attemptedMcqIds.size;

  const completedPyqs =
    completedPyqIds.size;

  const totalResources =
    totalTopics +
    totalNotes +
    totalMcqs +
    totalPyqs;

  const completedResources =
    completedTopics +
    completedNotes +
    completedMcqs +
    completedPyqs;

  const remainingResources = Math.max(
    totalResources - completedResources,
    0
  );

  const overallProgress =
    totalResources > 0
      ? Math.round(
          (completedResources /
            totalResources) *
            100
        )
      : 0;

  const isOverallComplete =
    totalResources > 0 &&
    overallProgress === 100;

  // -----------------------------------
  // PROFILE INFORMATION
  // -----------------------------------

  const userInitial =
    user.fullName
      .trim()
      .charAt(0)
      .toUpperCase() || "U";

  const memberSince =
    user.createdAt.toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Student Navigation */}
      <StudentNavbar />

      {/* Main Content */}
      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-6xl">
          {/* Page Header */}
          <div>
            <p className="text-sm font-semibold text-blue-400">
              My Account
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Student Profile
            </h1>

            <p className="mt-3 text-slate-400">
              View your account information,
              academic details and complete
              learning progress.
            </p>
          </div>

          {/* -------------------------------- */}
          {/* PROFILE HERO */}
          {/* -------------------------------- */}

          <section className="mt-10 overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-600/15 via-white/5 to-transparent p-7 sm:p-10">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              {/* User Information */}
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                {/* Avatar */}
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border border-blue-400/20 bg-blue-600 text-4xl font-bold text-white shadow-lg shadow-blue-600/20">
                  {userInitial}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
                      {user.role === "ADMIN"
                        ? "Administrator"
                        : "Student"}
                    </span>

                    {isOverallComplete && (
                      <span className="rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-400">
                        Learning Complete ✓
                      </span>
                    )}
                  </div>

                  <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
                    {user.fullName}
                  </h2>

                  <p className="mt-2 text-slate-400">
                    Registration No.{" "}
                    {user.registrationNumber}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-xs text-slate-300">
                      Section {user.section}
                    </span>

                    <span className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-xs text-slate-300">
                      Batch {user.admissionYear}
                    </span>
                  </div>
                </div>
              </div>

              {/* Overall Progress */}
              <div className="shrink-0 rounded-2xl border border-white/10 bg-slate-950/50 p-6">
                <p className="text-sm text-slate-400">
                  Overall Progress
                </p>

                <p
                  className={`mt-2 text-5xl font-bold ${
                    isOverallComplete
                      ? "text-green-400"
                      : "text-blue-400"
                  }`}
                >
                  {overallProgress}%
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  {completedResources} of{" "}
                  {totalResources} resources
                </p>
              </div>
            </div>
          </section>

          {/* -------------------------------- */}
          {/* LEARNING PROGRESS */}
          {/* -------------------------------- */}

          <section className="mt-10 rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-400">
                  Learning Progress
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  Your Complete Study Progress
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                  Progress includes completed
                  topics, notes, attempted MCQs
                  and completed previous year
                  questions.
                </p>
              </div>

              <p
                className={`text-5xl font-bold ${
                  isOverallComplete
                    ? "text-green-400"
                    : "text-blue-400"
                }`}
              >
                {overallProgress}%
              </p>
            </div>

            {/* Progress Bar */}
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-slate-300">
                  Overall Resource Progress
                </p>

                <p
                  className={`text-sm font-semibold ${
                    isOverallComplete
                      ? "text-green-400"
                      : "text-blue-400"
                  }`}
                >
                  {completedResources} /{" "}
                  {totalResources}
                </p>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isOverallComplete
                      ? "bg-green-500"
                      : "bg-blue-500"
                  }`}
                  style={{
                    width: `${overallProgress}%`,
                  }}
                />
              </div>

              {isOverallComplete && (
                <p className="mt-4 text-sm font-semibold text-green-400">
                  🎉 Amazing! You have completed
                  all available learning
                  resources.
                </p>
              )}
            </div>

            {/* Overall Statistics */}
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5">
                <p className="text-sm text-slate-500">
                  Total Resources
                </p>

                <p className="mt-2 text-3xl font-bold">
                  {totalResources}
                </p>
              </div>

              <div className="rounded-2xl border border-green-500/10 bg-green-500/[0.04] p-5">
                <p className="text-sm text-slate-500">
                  Completed
                </p>

                <p className="mt-2 text-3xl font-bold text-green-400">
                  {completedResources}
                </p>
              </div>

              <div className="rounded-2xl border border-blue-500/10 bg-blue-500/[0.04] p-5">
                <p className="text-sm text-slate-500">
                  Remaining
                </p>

                <p className="mt-2 text-3xl font-bold text-blue-400">
                  {remainingResources}
                </p>
              </div>
            </div>
          </section>

          {/* -------------------------------- */}
          {/* RESOURCE BREAKDOWN */}
          {/* -------------------------------- */}

          <section className="mt-10">
            <div>
              <p className="text-sm font-semibold text-blue-400">
                Progress Breakdown
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Learning Activity
              </h2>

              <p className="mt-3 text-sm text-slate-400">
                See your progress across every
                type of learning resource.
              </p>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Topics",
                  icon: "📚",
                  completed: completedTopics,
                  total: totalTopics,
                },
                {
                  title: "Notes",
                  icon: "📝",
                  completed: completedNotes,
                  total: totalNotes,
                },
                {
                  title: "MCQs",
                  icon: "✅",
                  completed: completedMcqs,
                  total: totalMcqs,
                },
                {
                  title: "PYQs",
                  icon: "📄",
                  completed: completedPyqs,
                  total: totalPyqs,
                },
              ].map((resource) => {
                const progress =
                  resource.total > 0
                    ? Math.round(
                        (resource.completed /
                          resource.total) *
                          100
                      )
                    : 0;

                const isComplete =
                  resource.total > 0 &&
                  progress === 100;

                return (
                  <div
                    key={resource.title}
                    className={`rounded-2xl border p-6 ${
                      isComplete
                        ? "border-green-500/20 bg-green-500/[0.04]"
                        : "border-white/10 bg-white/5"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${
                          isComplete
                            ? "bg-green-500/10"
                            : "bg-blue-600/10"
                        }`}
                      >
                        {isComplete
                          ? "✓"
                          : resource.icon}
                      </div>

                      <span
                        className={`text-sm font-bold ${
                          isComplete
                            ? "text-green-400"
                            : "text-blue-400"
                        }`}
                      >
                        {progress}%
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-bold">
                      {resource.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      {resource.completed} of{" "}
                      {resource.total} completed
                    </p>

                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full ${
                          isComplete
                            ? "bg-green-500"
                            : "bg-blue-500"
                        }`}
                        style={{
                          width: `${progress}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* -------------------------------- */}
          {/* SEMESTER-WISE PROGRESS */}
          {/* -------------------------------- */}

          <section className="mt-12">
            <div>
              <p className="text-sm font-semibold text-blue-400">
                Academic Progress
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Semester-wise Progress
              </h2>

              <p className="mt-3 text-sm text-slate-400">
                Complete progress across Topics,
                Notes, MCQs and PYQs for every
                semester.
              </p>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {semesters.map((semester) => {
                const semesterTopicIds =
                  semester.subjects.flatMap(
                    (subject) =>
                      subject.units.flatMap(
                        (unit) =>
                          unit.topics.map(
                            (topic) => topic.id
                          )
                      )
                  );

                const semesterNoteIds =
                  semester.subjects.flatMap(
                    (subject) =>
                      subject.units.flatMap(
                        (unit) =>
                          unit.notes.map(
                            (note) => note.id
                          )
                      )
                  );

                const semesterMcqIds =
                  semester.subjects.flatMap(
                    (subject) =>
                      subject.units.flatMap(
                        (unit) =>
                          unit.mcqs.map(
                            (mcq) => mcq.id
                          )
                      )
                  );

                const semesterPyqIds =
                  semester.subjects.flatMap(
                    (subject) =>
                      subject.units.flatMap(
                        (unit) =>
                          unit.pyqs.map(
                            (pyq) => pyq.id
                          )
                      )
                  );

                const semesterTotal =
                  semesterTopicIds.length +
                  semesterNoteIds.length +
                  semesterMcqIds.length +
                  semesterPyqIds.length;

                const semesterCompleted =
                  semesterTopicIds.filter(
                    (id) =>
                      completedTopicIds.has(id)
                  ).length +
                  semesterNoteIds.filter(
                    (id) =>
                      completedNoteIds.has(id)
                  ).length +
                  semesterMcqIds.filter(
                    (id) =>
                      attemptedMcqIds.has(id)
                  ).length +
                  semesterPyqIds.filter(
                    (id) =>
                      completedPyqIds.has(id)
                  ).length;

                const semesterProgress =
                  semesterTotal > 0
                    ? Math.round(
                        (semesterCompleted /
                          semesterTotal) *
                          100
                      )
                    : 0;

                const isComplete =
                  semesterTotal > 0 &&
                  semesterProgress === 100;

                return (
                  <Link
                    key={semester.id}
                    href={`/semester/${semester.number}`}
                    className={`group rounded-2xl border p-6 transition hover:-translate-y-1 ${
                      isComplete
                        ? "border-green-500/20 bg-green-500/[0.04] hover:border-green-500/50"
                        : "border-white/10 bg-white/5 hover:border-blue-500/50 hover:bg-white/[0.08]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p
                          className={`text-sm font-semibold ${
                            isComplete
                              ? "text-green-400"
                              : "text-blue-400"
                          }`}
                        >
                          Semester{" "}
                          {semester.number}
                        </p>

                        <h3 className="mt-2 text-xl font-bold transition group-hover:text-blue-400">
                          {semester.title}
                        </h3>
                      </div>

                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                          isComplete
                            ? "border-green-500/20 bg-green-500/10 text-green-400"
                            : "border-blue-500/20 bg-blue-500/10 text-blue-400"
                        }`}
                      >
                        {semesterProgress}%
                      </span>
                    </div>

                    <div className="mt-6">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-xs text-slate-500">
                          Resource Progress
                        </p>

                        <p className="text-xs font-semibold text-slate-400">
                          {semesterCompleted} /{" "}
                          {semesterTotal}
                        </p>
                      </div>

                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full ${
                            isComplete
                              ? "bg-green-500"
                              : "bg-blue-500"
                          }`}
                          style={{
                            width: `${semesterProgress}%`,
                          }}
                        />
                      </div>
                    </div>

                    <p
                      className={`mt-5 text-sm font-semibold ${
                        isComplete
                          ? "text-green-400"
                          : "text-blue-400"
                      }`}
                    >
                      {isComplete
                        ? "Completed ✓"
                        : "View Semester →"}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* -------------------------------- */}
          {/* ACCOUNT INFORMATION */}
          {/* -------------------------------- */}

          <section className="mt-12">
            <div>
              <p className="text-sm font-semibold text-blue-400">
                Account Details
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Your Information
              </h2>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: "👤",
                  label: "Full Name",
                  value: user.fullName,
                },
                {
                  icon: "🎓",
                  label:
                    "Registration Number",
                  value:
                    user.registrationNumber,
                },
                {
                  icon: "👥",
                  label: "Section",
                  value: user.section,
                },
                {
                  icon: "📅",
                  label: "Admission Year",
                  value: String(
                    user.admissionYear
                  ),
                },
                {
                  icon: "📱",
                  label: "Mobile Number",
                  value: user.mobileNumber,
                },
                {
                  icon: "🛡️",
                  label: "Account Role",
                  value:
                    user.role === "ADMIN"
                      ? "Administrator"
                      : "Student",
                },
                {
                  icon: "✨",
                  label: "Member Since",
                  value: memberSince,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-white/5 p-6"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-xl">
                      {item.icon}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm text-slate-500">
                        {item.label}
                      </p>

                      <p className="mt-2 break-words font-semibold text-slate-200">
                        {item.value}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* -------------------------------- */}
          {/* SECURITY */}
          {/* -------------------------------- */}

          <section className="mt-12 rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-600/10 via-white/[0.03] to-transparent p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-400">
                  Account Security
                </p>

                <h2 className="mt-2 text-xl font-bold">
                  Keep your account secure
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                  Use a strong password and
                  never share your login
                  credentials with anyone.
                </p>
              </div>

              <Link
                href="/profile/change-password"
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                Change Password →
              </Link>
            </div>
          </section>

          {/* Back to Dashboard */}
          <div className="mt-8">
            <Link
              href="/dashboard"
              className="text-sm font-semibold text-blue-400 transition hover:text-blue-300"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}