import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

type SubjectPageProps = {
  params: Promise<{
    code: string;
  }>;
};

export default async function SubjectPage({
  params,
}: SubjectPageProps) {
  // ===================================
  // GET SUBJECT CODE
  // ===================================

  const { code } = await params;
  const subjectCode = decodeURIComponent(code);

  // ===================================
  // AUTHENTICATION
  // ===================================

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

  // ===================================
  // GET SUBJECT + ALL RESOURCES
  // ===================================

  const subject = await prisma.subject.findUnique({
    where: {
      code: subjectCode,
    },
    include: {
      semester: true,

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

          _count: {
            select: {
              topics: true,
              notes: true,
              mcqs: true,
              pyqs: true,
            },
          },
        },
      },
    },
  });

  if (!subject) {
    notFound();
  }

  // ===================================
  // GET ALL RESOURCE IDS
  // ===================================

  const allTopicIds = subject.units.flatMap(
    (unit) =>
      unit.topics.map((topic) => topic.id)
  );

  const allNoteIds = subject.units.flatMap(
    (unit) =>
      unit.notes.map((note) => note.id)
  );

  const allMCQIds = subject.units.flatMap(
    (unit) =>
      unit.mcqs.map((mcq) => mcq.id)
  );

  const allPYQIds = subject.units.flatMap(
    (unit) =>
      unit.pyqs.map((pyq) => pyq.id)
  );

  // ===================================
  // GET CURRENT USER'S PROGRESS
  // ===================================

  const [
    completedTopicProgress,
    completedNoteProgress,
    completedMCQProgress,
    completedPYQProgress,
  ] = await Promise.all([
    // TOPICS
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

    // NOTES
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

    // MCQS
    allMCQIds.length > 0
      ? prisma.mCQProgress.findMany({
          where: {
            userId: session.userId,
            attempted: true,
            mcqId: {
              in: allMCQIds,
            },
          },
          select: {
            mcqId: true,
          },
        })
      : Promise.resolve([]),

    // PYQS
    allPYQIds.length > 0
      ? prisma.pYQProgress.findMany({
          where: {
            userId: session.userId,
            completed: true,
            pyqId: {
              in: allPYQIds,
            },
          },
          select: {
            pyqId: true,
          },
        })
      : Promise.resolve([]),
  ]);

  // ===================================
  // CREATE COMPLETED ID SETS
  // ===================================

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

  const completedMCQIds = new Set(
    completedMCQProgress.map(
      (progress) => progress.mcqId
    )
  );

  const completedPYQIds = new Set(
    completedPYQProgress.map(
      (progress) => progress.pyqId
    )
  );

  // ===================================
  // SUBJECT TOTALS
  // ===================================

  const totalTopics = allTopicIds.length;
  const totalNotes = allNoteIds.length;
  const totalMCQs = allMCQIds.length;
  const totalPYQs = allPYQIds.length;

  const completedTopics =
    completedTopicIds.size;

  const completedNotes =
    completedNoteIds.size;

  const completedMCQs =
    completedMCQIds.size;

  const completedPYQs =
    completedPYQIds.size;

  // ===================================
  // SUBJECT OVERALL PROGRESS
  // ===================================

  const totalResources =
    totalTopics +
    totalNotes +
    totalMCQs +
    totalPYQs;

  const completedResources =
    completedTopics +
    completedNotes +
    completedMCQs +
    completedPYQs;

  const subjectProgress =
    totalResources > 0
      ? Math.round(
          (completedResources /
            totalResources) *
            100
        )
      : 0;

  const isSubjectComplete =
    subjectProgress === 100 &&
    totalResources > 0;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Student Navigation */}
      <StudentNavbar role={session?.role} />

      {/* Main Content */}
      <main className="px-6 py-12">
        <div className="mx-auto max-w-6xl">

          {/* Back Button */}
          <Link
            href={`/semester/${subject.semester.number}`}
            className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
          >
            ← Back to {subject.semester.title}
          </Link>

          {/* ===================================
              SUBJECT HEADER
          =================================== */}

          <section
            className={`mt-10 overflow-hidden rounded-3xl border p-8 sm:p-10 glass-panel ${
              isSubjectComplete
                ? "border-green-500/20 bg-gradient-to-br from-green-500/10 via-slate-900/50 to-transparent"
                : "border-blue-500/20 bg-gradient-to-br from-blue-600/15 via-slate-900/50 to-transparent"
            }`}
          >
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">

              <div className="max-w-3xl">
                <p
                  className={`text-sm font-semibold ${
                    isSubjectComplete
                      ? "text-green-400"
                      : "text-blue-400"
                  }`}
                >
                  {subject.code}
                </p>

                <h1 className="mt-3 text-4xl font-bold sm:text-5xl">
                  {subject.name}
                </h1>

                <p className="mt-3 text-slate-400">
                  {subject.semester.title}
                </p>

                {subject.description && (
                  <p className="mt-6 max-w-3xl leading-7 text-slate-300">
                    {subject.description}
                  </p>
                )}
              </div>

              {/* Header Statistics */}
              <div className="grid shrink-0 grid-cols-2 gap-3">

                <div className="min-w-32 rounded-2xl border border-white/10 bg-slate-950/50 p-5">
                  <p className="text-sm text-slate-400">
                    Resources
                  </p>

                  <p className="mt-2 text-3xl font-bold text-blue-400">
                    {totalResources}
                  </p>
                </div>

                <div className="min-w-32 rounded-2xl border border-white/10 bg-slate-950/50 p-5">
                  <p className="text-sm text-slate-400">
                    Progress
                  </p>

                  <p
                    className={`mt-2 text-3xl font-bold ${
                      isSubjectComplete
                        ? "text-green-400"
                        : "text-blue-400"
                    }`}
                  >
                    {subjectProgress}%
                  </p>
                </div>

              </div>
            </div>
          </section>

          {/* ===================================
              SUBJECT PROGRESS OVERVIEW
          =================================== */}

          <section className="mt-8 rounded-2xl border border-white/10 p-6 sm:p-8 glass-panel">

            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

              <div>
                <p className="text-sm font-semibold text-blue-400">
                  Subject Progress
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  Your Overall Progress
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  {completedResources} of{" "}
                  {totalResources} resources
                  completed
                </p>
              </div>

              <p
                className={`text-5xl font-bold ${
                  isSubjectComplete
                    ? "text-green-400"
                    : "text-blue-400"
                }`}
              >
                {subjectProgress}%
              </p>

            </div>

            {/* Overall Progress Bar */}
            <div className="mt-7">

              <div className="mb-2 flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-slate-300">
                  Overall Subject Progress
                </p>

                <p
                  className={`text-sm font-semibold ${
                    isSubjectComplete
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
                    isSubjectComplete
                      ? "bg-green-500"
                      : "bg-blue-500"
                  }`}
                  style={{
                    width: `${subjectProgress}%`,
                  }}
                />
              </div>

              {isSubjectComplete && (
                <p className="mt-4 text-sm font-semibold text-green-400">
                  🎉 Excellent! You have completed
                  all resources in this subject.
                </p>
              )}

            </div>

            {/* ===================================
                RESOURCE BREAKDOWN
            =================================== */}

            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

              {/* Topics */}
              <div className="rounded-xl border border-white/10 p-4 glass-panel">
                <p className="text-xs text-slate-500">
                  Topics
                </p>

                <p className="mt-2 text-xl font-bold">
                  {completedTopics} / {totalTopics}
                </p>
              </div>

              {/* Notes */}
              <div className="rounded-xl border border-white/10 p-4 glass-panel">
                <p className="text-xs text-slate-500">
                  Notes
                </p>

                <p className="mt-2 text-xl font-bold">
                  {completedNotes} / {totalNotes}
                </p>
              </div>

              {/* MCQs */}
              <div className="rounded-xl border border-white/10 p-4 glass-panel">
                <p className="text-xs text-slate-500">
                  MCQs
                </p>

                <p className="mt-2 text-xl font-bold">
                  {completedMCQs} / {totalMCQs}
                </p>
              </div>

              {/* PYQs */}
              <div className="rounded-xl border border-white/10 p-4 glass-panel">
                <p className="text-xs text-slate-500">
                  PYQs
                </p>

                <p className="mt-2 text-xl font-bold">
                  {completedPYQs} / {totalPYQs}
                </p>
              </div>

            </div>

          </section>

          {/* ===================================
              UNITS SECTION
          =================================== */}

          <section className="mt-12">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

              <div>
                <p className="text-sm font-medium text-blue-400">
                  Study Content
                </p>

                <h2 className="mt-2 text-3xl font-bold">
                  Course Units
                </h2>

                <p className="mt-3 text-slate-400">
                  Select a unit to access topics,
                  notes, MCQs and previous year
                  questions.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 px-5 py-3">
                <p className="text-sm text-slate-400">
                  Total Units
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {subject.units.length}
                </p>
              </div>

            </div>

            {/* ===================================
                UNIT CARDS
            =================================== */}

            {subject.units.length > 0 && (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                {subject.units.map((unit) => {

                  // -------------------------------
                  // UNIT RESOURCE IDS
                  // -------------------------------

                  const unitTopicIds =
                    unit.topics.map(
                      (topic) => topic.id
                    );

                  const unitNoteIds =
                    unit.notes.map(
                      (note) => note.id
                    );

                  const unitMCQIds =
                    unit.mcqs.map(
                      (mcq) => mcq.id
                    );

                  const unitPYQIds =
                    unit.pyqs.map(
                      (pyq) => pyq.id
                    );

                  // -------------------------------
                  // UNIT TOTAL RESOURCES
                  // -------------------------------

                  const unitTotalResources =
                    unitTopicIds.length +
                    unitNoteIds.length +
                    unitMCQIds.length +
                    unitPYQIds.length;

                  // -------------------------------
                  // UNIT COMPLETED RESOURCES
                  // -------------------------------

                  const unitCompletedTopics =
                    unitTopicIds.filter(
                      (id) =>
                        completedTopicIds.has(id)
                    ).length;

                  const unitCompletedNotes =
                    unitNoteIds.filter(
                      (id) =>
                        completedNoteIds.has(id)
                    ).length;

                  const unitCompletedMCQs =
                    unitMCQIds.filter(
                      (id) =>
                        completedMCQIds.has(id)
                    ).length;

                  const unitCompletedPYQs =
                    unitPYQIds.filter(
                      (id) =>
                        completedPYQIds.has(id)
                    ).length;

                  const unitCompletedResources =
                    unitCompletedTopics +
                    unitCompletedNotes +
                    unitCompletedMCQs +
                    unitCompletedPYQs;

                  // -------------------------------
                  // UNIT PROGRESS
                  // -------------------------------

                  const unitProgress =
                    unitTotalResources > 0
                      ? Math.round(
                          (unitCompletedResources /
                            unitTotalResources) *
                            100
                        )
                      : 0;

                  const isUnitComplete =
                    unitProgress === 100 &&
                    unitTotalResources > 0;

                  return (
                    <Link
                      key={unit.id}
                      href={`/unit/${unit.id}`}
                      className={`group flex flex-col rounded-2xl border p-6 transition duration-200 glass-panel-interactive ${
                        isUnitComplete
                          ? "border-green-500/20 bg-green-500/[0.04] hover:border-green-500/50"
                          : "border-white/10 hover:border-blue-500/50"
                      }`}
                    >

                      {/* Unit Header */}
                      <div className="flex items-start justify-between gap-4">

                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl font-bold ${
                            isUnitComplete
                              ? "bg-green-500/20 text-green-400"
                              : "bg-blue-600/20 text-blue-400"
                          }`}
                        >
                          {isUnitComplete
                            ? "✓"
                            : unit.number}
                        </div>

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-medium ${
                            isUnitComplete
                              ? "border-green-500/20 bg-green-500/10 text-green-400"
                              : "border-white/10 bg-slate-950/50 text-slate-400"
                          }`}
                        >
                          {unitTotalResources}{" "}
                          {unitTotalResources === 1
                            ? "Resource"
                            : "Resources"}
                        </span>

                      </div>

                      {/* Unit Information */}
                      <div className="mt-5">

                        <p
                          className={`text-sm font-semibold ${
                            isUnitComplete
                              ? "text-green-400"
                              : "text-blue-400"
                          }`}
                        >
                          Unit {unit.number}
                        </p>

                        <h3
                          className={`mt-2 text-xl font-bold transition ${
                            isUnitComplete
                              ? "text-green-400"
                              : "group-hover:text-blue-400"
                          }`}
                        >
                          {unit.title}
                        </h3>

                        {unit.description && (
                          <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">
                            {unit.description}
                          </p>
                        )}

                      </div>

                      {/* ===================================
                          UNIT PROGRESS
                      =================================== */}

                      <div className="mt-6 rounded-xl border border-white/10 bg-slate-950/40 p-4">

                        <div className="flex items-center justify-between gap-4">

                          <p className="text-xs font-medium text-slate-400">
                            Unit Progress
                          </p>

                          <p
                            className={`text-sm font-bold ${
                              isUnitComplete
                                ? "text-green-400"
                                : "text-blue-400"
                            }`}
                          >
                            {unitProgress}%
                          </p>

                        </div>

                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isUnitComplete
                                ? "bg-green-500"
                                : "bg-blue-500"
                            }`}
                            style={{
                              width: `${unitProgress}%`,
                            }}
                          />
                        </div>

                        <p className="mt-3 text-xs text-slate-500">
                          {unitCompletedResources} of{" "}
                          {unitTotalResources} resources
                          completed
                        </p>

                      </div>

                      {/* ===================================
                          CONTENT COUNTS
                      =================================== */}

                      <div className="mt-6 grid grid-cols-2 gap-2">

                        <div className="rounded-lg bg-slate-950/50 p-3">
                          <p className="text-xs text-slate-500">
                            Topics
                          </p>

                          <p className="mt-1 font-bold">
                            {unitCompletedTopics} /{" "}
                            {unit._count.topics}
                          </p>
                        </div>

                        <div className="rounded-lg bg-slate-950/50 p-3">
                          <p className="text-xs text-slate-500">
                            Notes
                          </p>

                          <p className="mt-1 font-bold">
                            {unitCompletedNotes} /{" "}
                            {unit._count.notes}
                          </p>
                        </div>

                        <div className="rounded-lg bg-slate-950/50 p-3">
                          <p className="text-xs text-slate-500">
                            MCQs
                          </p>

                          <p className="mt-1 font-bold">
                            {unitCompletedMCQs} /{" "}
                            {unit._count.mcqs}
                          </p>
                        </div>

                        <div className="rounded-lg bg-slate-950/50 p-3">
                          <p className="text-xs text-slate-500">
                            PYQs
                          </p>

                          <p className="mt-1 font-bold">
                            {unitCompletedPYQs} /{" "}
                            {unit._count.pyqs}
                          </p>
                        </div>

                      </div>

                      {/* Open Unit */}
                      <p
                        className={`mt-auto pt-6 text-sm font-semibold ${
                          isUnitComplete
                            ? "text-green-400"
                            : "text-blue-400"
                        }`}
                      >
                        {isUnitComplete
                          ? "Open Unit · Completed ✓"
                          : "Open Unit →"}
                      </p>

                    </Link>
                  );
                })}

              </div>
            )}

            {/* No Units */}
            {subject.units.length === 0 && (
              <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">

                <h3 className="text-xl font-bold">
                  No Units Available
                </h3>

                <p className="mt-3 text-slate-400">
                  Units have not been added to
                  this subject yet.
                </p>

              </div>
            )}

          </section>

        </div>
      </main>
    </div>
  );
}