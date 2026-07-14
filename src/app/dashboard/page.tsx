import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export default async function DashboardPage() {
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
  // GET USER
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
      role: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  // -----------------------------------
  // GET SEMESTERS + ALL RESOURCES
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
                  orderBy: [
                    {
                      order: "asc",
                    },
                    {
                      createdAt: "asc",
                    },
                  ],
                  select: {
                    id: true,
                    title: true,
                    order: true,
                  },
                },

                notes: {
                  orderBy: [
                    {
                      order: "asc",
                    },
                    {
                      createdAt: "asc",
                    },
                  ],
                  select: {
                    id: true,
                    title: true,
                    order: true,
                  },
                },

                mcqs: {
                  orderBy: {
                    createdAt: "asc",
                  },
                  select: {
                    id: true,
                  },
                },

                pyqs: {
                  orderBy: [
                    {
                      year: "desc",
                    },
                    {
                      createdAt: "desc",
                    },
                  ],
                  select: {
                    id: true,
                    title: true,
                  },
                },
              },
            },
          },
        },
      },
    });

  // -----------------------------------
  // TOTAL SUBJECTS
  // -----------------------------------

  const totalSubjects = semesters.reduce(
    (total, semester) =>
      total + semester.subjects.length,
    0
  );

  // -----------------------------------
  // GET ALL RESOURCE IDs
  // -----------------------------------

  const allTopicIds = semesters.flatMap(
    (semester) =>
      semester.subjects.flatMap((subject) =>
        subject.units.flatMap((unit) =>
          unit.topics.map((topic) => topic.id)
        )
      )
  );

  const allNoteIds = semesters.flatMap(
    (semester) =>
      semester.subjects.flatMap((subject) =>
        subject.units.flatMap((unit) =>
          unit.notes.map((note) => note.id)
        )
      )
  );

  const allMcqIds = semesters.flatMap(
    (semester) =>
      semester.subjects.flatMap((subject) =>
        subject.units.flatMap((unit) =>
          unit.mcqs.map((mcq) => mcq.id)
        )
      )
  );

  const allPyqIds = semesters.flatMap(
    (semester) =>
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
  // OVERALL DASHBOARD PROGRESS
  // Topics + Notes + MCQs + PYQs
  // -----------------------------------

  const totalResources =
    allTopicIds.length +
    allNoteIds.length +
    allMcqIds.length +
    allPyqIds.length;

  const completedResources =
    completedTopicIds.size +
    completedNoteIds.size +
    attemptedMcqIds.size +
    completedPyqIds.size;

  const overallProgress =
    totalResources > 0
      ? Math.round(
          (completedResources /
            totalResources) *
            100
        )
      : 0;

  const remainingResources = Math.max(
    totalResources - completedResources,
    0
  );

  // -----------------------------------
  // CONTINUE LEARNING
  // Currently continues next incomplete topic
  // -----------------------------------

  let continueLearning:
    | {
        semesterNumber: number;
        semesterTitle: string;
        subjectCode: string;
        subjectName: string;
        unitId: string;
        unitNumber: number;
        unitTitle: string;
        topicId: string;
        topicOrder: number;
        topicTitle: string;
      }
    | null = null;

  outerLoop: for (const semester of semesters) {
    for (const subject of semester.subjects) {
      for (const unit of subject.units) {
        for (const topic of unit.topics) {
          if (
            !completedTopicIds.has(topic.id)
          ) {
            continueLearning = {
              semesterNumber:
                semester.number,
              semesterTitle:
                semester.title,
              subjectCode: subject.code,
              subjectName: subject.name,
              unitId: unit.id,
              unitNumber: unit.number,
              unitTitle: unit.title,
              topicId: topic.id,
              topicOrder: topic.order,
              topicTitle: topic.title,
            };

            break outerLoop;
          }
        }
      }
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Student Navigation */}
      <StudentNavbar />

      {/* Dashboard Content */}
      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-6xl">
          {/* -----------------------------------
              WELCOME SECTION
          ----------------------------------- */}

          <section className="overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-600/15 via-white/5 to-transparent p-7 sm:p-10">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold uppercase tracking-wider text-blue-400">
                  Student Dashboard
                </p>

                <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
                  Welcome back,{" "}
                  {user.fullName} 👋
                </h1>

                <p className="mt-4 max-w-xl text-base leading-7 text-slate-400">
                  Access your subjects,
                  explore unit-wise study
                  material, revise notes,
                  practice MCQs and prepare
                  with previous year questions.
                </p>
              </div>

              {/* Learning Overview */}
              <div className="grid shrink-0 grid-cols-2 gap-3">
                <div className="min-w-32 rounded-2xl border border-white/10 bg-slate-950/50 p-5">
                  <p className="text-sm text-slate-400">
                    Semesters
                  </p>

                  <p className="mt-2 text-3xl font-bold text-blue-400">
                    {semesters.length}
                  </p>
                </div>

                <div className="min-w-32 rounded-2xl border border-white/10 bg-slate-950/50 p-5">
                  <p className="text-sm text-slate-400">
                    Subjects
                  </p>

                  <p className="mt-2 text-3xl font-bold text-blue-400">
                    {totalSubjects}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* -----------------------------------
              STUDENT INFORMATION
          ----------------------------------- */}

          <section className="mt-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Registration Number */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-xl">
                    🎓
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm text-slate-500">
                      Registration Number
                    </p>

                    <p className="mt-1 truncate font-semibold text-slate-200">
                      {
                        user.registrationNumber
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Section */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-xl">
                    👥
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Section
                    </p>

                    <p className="mt-1 font-semibold text-slate-200">
                      {user.section}
                    </p>
                  </div>
                </div>
              </div>

              {/* Admission Year */}
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-xl">
                    📅
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Admission Year
                    </p>

                    <p className="mt-1 font-semibold text-slate-200">
                      {user.admissionYear}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* -----------------------------------
              CONTINUE LEARNING
          ----------------------------------- */}

          {continueLearning && (
            <section className="mt-8 overflow-hidden rounded-3xl border border-blue-500/30 bg-gradient-to-br from-blue-600/15 via-blue-500/[0.05] to-transparent p-6 sm:p-8">
              <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
                      Continue Learning
                    </span>

                    <span className="text-xs text-slate-500">
                      {
                        continueLearning.semesterTitle
                      }
                    </span>
                  </div>

                  <p className="mt-5 text-sm font-semibold text-blue-400">
                    {
                      continueLearning.subjectCode
                    }{" "}
                    · Unit{" "}
                    {
                      continueLearning.unitNumber
                    }{" "}
                    · Topic{" "}
                    {
                      continueLearning.topicOrder
                    }
                  </p>

                  <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                    {
                      continueLearning.topicTitle
                    }
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    {
                      continueLearning.subjectName
                    }
                    {" · "}
                    {
                      continueLearning.unitTitle
                    }
                  </p>

                  <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-400">
                    Pick up where you left off
                    and continue completing your
                    remaining topics.
                  </p>
                </div>

                <div className="shrink-0">
                  <Link
                    href={`/unit/${continueLearning.unitId}/topics#topic-${continueLearning.topicId}`}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500 sm:w-auto"
                  >
                    Continue Learning →
                  </Link>
                </div>
              </div>
            </section>
          )}

          {/* -----------------------------------
              ALL TOPICS COMPLETED
          ----------------------------------- */}

          {!continueLearning &&
            allTopicIds.length > 0 && (
              <section className="mt-8 rounded-3xl border border-green-500/20 bg-green-500/[0.05] p-6 sm:p-8">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-green-500/10 text-2xl">
                    🎉
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-green-400">
                      Topics Complete
                    </p>

                    <h2 className="mt-2 text-2xl font-bold">
                      You have completed all
                      available topics!
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                      Excellent work. You can
                      continue with notes, MCQs
                      and previous year questions.
                    </p>
                  </div>
                </div>
              </section>
            )}

          {/* -----------------------------------
              OVERALL LEARNING PROGRESS
          ----------------------------------- */}

          <section className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <p className="text-sm font-semibold text-blue-400">
                  Learning Progress
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  Your Overall Progress
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Your overall progress includes
                  completed topics, notes, MCQs
                  and previous year questions.
                </p>
              </div>

              <div className="shrink-0">
                <p
                  className={`text-5xl font-bold ${
                    overallProgress === 100 &&
                    totalResources > 0
                      ? "text-green-400"
                      : "text-blue-400"
                  }`}
                >
                  {overallProgress}%
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Overall completion
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-slate-300">
                  Resources Completed
                </p>

                <p
                  className={`text-sm font-semibold ${
                    overallProgress === 100 &&
                    totalResources > 0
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
                    overallProgress === 100 &&
                    totalResources > 0
                      ? "bg-green-500"
                      : "bg-blue-500"
                  }`}
                  style={{
                    width: `${overallProgress}%`,
                  }}
                />
              </div>

              {overallProgress === 100 &&
                totalResources > 0 && (
                  <p className="mt-4 text-sm font-semibold text-green-400">
                    🎉 Amazing! You have
                    completed all available
                    learning resources.
                  </p>
                )}
            </div>

            {/* Progress Statistics */}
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

            {/* Resource Type Statistics */}
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5">
                <p className="text-sm text-slate-500">
                  Topics
                </p>

                <p className="mt-2 text-xl font-bold">
                  {completedTopicIds.size} /{" "}
                  {allTopicIds.length}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5">
                <p className="text-sm text-slate-500">
                  Notes
                </p>

                <p className="mt-2 text-xl font-bold">
                  {completedNoteIds.size} /{" "}
                  {allNoteIds.length}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5">
                <p className="text-sm text-slate-500">
                  MCQs
                </p>

                <p className="mt-2 text-xl font-bold">
                  {attemptedMcqIds.size} /{" "}
                  {allMcqIds.length}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5">
                <p className="text-sm text-slate-500">
                  PYQs
                </p>

                <p className="mt-2 text-xl font-bold">
                  {completedPyqIds.size} /{" "}
                  {allPyqIds.length}
                </p>
              </div>
            </div>
          </section>

          {/* -----------------------------------
              SEMESTER SECTION
          ----------------------------------- */}

          <section className="mt-14">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-400">
                  Your Learning
                </p>

                <h2 className="mt-2 text-3xl font-bold">
                  Choose a Semester
                </h2>

                <p className="mt-3 text-slate-400">
                  Select your semester to
                  explore subjects and study
                  resources.
                </p>
              </div>

              <div className="text-sm text-slate-500">
                {totalSubjects}{" "}
                {totalSubjects === 1
                  ? "subject"
                  : "subjects"}{" "}
                available
              </div>
            </div>

            {/* Semester Cards */}
            {semesters.length > 0 && (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {semesters.map(
                  (semester) => {
                    // Semester resource IDs
                    const semesterTopicIds =
                      semester.subjects.flatMap(
                        (subject) =>
                          subject.units.flatMap(
                            (unit) =>
                              unit.topics.map(
                                (topic) =>
                                  topic.id
                              )
                          )
                      );

                    const semesterNoteIds =
                      semester.subjects.flatMap(
                        (subject) =>
                          subject.units.flatMap(
                            (unit) =>
                              unit.notes.map(
                                (note) =>
                                  note.id
                              )
                          )
                      );

                    const semesterMcqIds =
                      semester.subjects.flatMap(
                        (subject) =>
                          subject.units.flatMap(
                            (unit) =>
                              unit.mcqs.map(
                                (mcq) =>
                                  mcq.id
                              )
                          )
                      );

                    const semesterPyqIds =
                      semester.subjects.flatMap(
                        (subject) =>
                          subject.units.flatMap(
                            (unit) =>
                              unit.pyqs.map(
                                (pyq) =>
                                  pyq.id
                              )
                          )
                      );

                    // Total semester resources
                    const totalSemesterResources =
                      semesterTopicIds.length +
                      semesterNoteIds.length +
                      semesterMcqIds.length +
                      semesterPyqIds.length;

                    // Completed semester resources
                    const completedSemesterTopics =
                      semesterTopicIds.filter(
                        (id) =>
                          completedTopicIds.has(
                            id
                          )
                      ).length;

                    const completedSemesterNotes =
                      semesterNoteIds.filter(
                        (id) =>
                          completedNoteIds.has(
                            id
                          )
                      ).length;

                    const completedSemesterMcqs =
                      semesterMcqIds.filter(
                        (id) =>
                          attemptedMcqIds.has(
                            id
                          )
                      ).length;

                    const completedSemesterPyqs =
                      semesterPyqIds.filter(
                        (id) =>
                          completedPyqIds.has(
                            id
                          )
                      ).length;

                    const completedSemesterResources =
                      completedSemesterTopics +
                      completedSemesterNotes +
                      completedSemesterMcqs +
                      completedSemesterPyqs;

                    // Semester progress
                    const semesterProgress =
                      totalSemesterResources > 0
                        ? Math.round(
                            (completedSemesterResources /
                              totalSemesterResources) *
                              100
                          )
                        : 0;

                    const isSemesterComplete =
                      totalSemesterResources >
                        0 &&
                      semesterProgress === 100;

                    return (
                      <Link
                        key={semester.id}
                        href={`/semester/${semester.number}`}
                        className={`group relative overflow-hidden rounded-2xl border p-6 transition duration-200 hover:-translate-y-1 ${
                          isSemesterComplete
                            ? "border-green-500/20 bg-green-500/[0.04] hover:border-green-500/50"
                            : "border-white/10 bg-white/5 hover:border-blue-500/50 hover:bg-white/[0.08]"
                        }`}
                      >
                        {/* Semester Number */}
                        <div className="flex items-start justify-between gap-4">
                          <div
                            className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl font-bold transition ${
                              isSemesterComplete
                                ? "bg-green-500/20 text-green-400"
                                : "bg-blue-600/20 text-blue-400 group-hover:bg-blue-600 group-hover:text-white"
                            }`}
                          >
                            {isSemesterComplete
                              ? "✓"
                              : semester.number}
                          </div>

                          <span
                            className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                              isSemesterComplete
                                ? "border-green-500/20 bg-green-500/10 text-green-400"
                                : "border-blue-500/20 bg-blue-500/10 text-blue-400"
                            }`}
                          >
                            {
                              semesterProgress
                            }
                            %
                          </span>
                        </div>

                        {/* Semester Information */}
                        <h3 className="mt-6 text-xl font-bold transition group-hover:text-blue-400">
                          {semester.title}
                        </h3>

                        <p className="mt-2 text-sm text-slate-400">
                          {
                            semester
                              .subjects
                              .length
                          }{" "}
                          {semester
                            .subjects
                            .length === 1
                            ? "Subject"
                            : "Subjects"}
                        </p>

                        {/* Semester Progress */}
                        <div className="mt-6">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-xs text-slate-500">
                              Overall Progress
                            </p>

                            <p
                              className={`text-xs font-semibold ${
                                isSemesterComplete
                                  ? "text-green-400"
                                  : "text-slate-400"
                              }`}
                            >
                              {
                                completedSemesterResources
                              }{" "}
                              /{" "}
                              {
                                totalSemesterResources
                              }
                            </p>
                          </div>

                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isSemesterComplete
                                  ? "bg-green-500"
                                  : "bg-blue-500"
                              }`}
                              style={{
                                width: `${semesterProgress}%`,
                              }}
                            />
                          </div>
                        </div>

                        {/* Open Semester */}
                        <p
                          className={`mt-5 text-sm font-semibold ${
                            isSemesterComplete
                              ? "text-green-400"
                              : "text-blue-400"
                          }`}
                        >
                          {isSemesterComplete
                            ? "Completed ✓"
                            : "Explore Semester →"}
                        </p>
                      </Link>
                    );
                  }
                )}
              </div>
            )}

            {/* No Semesters */}
            {semesters.length === 0 && (
              <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600/10 text-2xl">
                  📚
                </div>

                <h3 className="mt-5 text-xl font-bold">
                  No Semesters Available
                </h3>

                <p className="mt-3 text-slate-400">
                  Semester content has not
                  been added yet.
                </p>
              </div>
            )}
          </section>

          {/* -----------------------------------
              QUICK INFORMATION
          ----------------------------------- */}

          <section className="mt-14 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-400">
                  LPUIANS Study Hub
                </p>

                <h2 className="mt-2 text-xl font-bold">
                  Everything you need,
                  organized unit-wise.
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Explore topics, read notes,
                  practice MCQs and revise
                  previous year questions from
                  one place.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  "Topics",
                  "Notes",
                  "MCQs",
                  "PYQs",
                ].map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-xs font-semibold text-blue-400"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="mt-14 border-t border-white/10 py-8 text-center">
            <p className="text-sm text-slate-500">
              LPUIANS · Learn smarter,
              prepare better.
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}