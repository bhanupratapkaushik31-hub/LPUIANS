import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

type SemesterPageProps = {
  params: Promise<{
    number: string;
  }>;
};

export default async function SemesterPage({
  params,
}: SemesterPageProps) {
  // -----------------------------------
  // GET SEMESTER NUMBER
  // -----------------------------------

  const { number } = await params;
  const semesterNumber = Number(number);

  // Allow only Semester 1 to Semester 4
  if (
    !Number.isInteger(semesterNumber) ||
    semesterNumber < 1 ||
    semesterNumber > 4
  ) {
    notFound();
  }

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
  // GET SEMESTER DATA
  // -----------------------------------

  const semester =
    await prisma.semester.findUnique({
      where: {
        number: semesterNumber,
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

  // Semester not found
  if (!semester) {
    notFound();
  }

  // -----------------------------------
  // GET ALL RESOURCE IDs
  // -----------------------------------

  const semesterTopicIds =
    semester.subjects.flatMap((subject) =>
      subject.units.flatMap((unit) =>
        unit.topics.map((topic) => topic.id)
      )
    );

  const semesterNoteIds =
    semester.subjects.flatMap((subject) =>
      subject.units.flatMap((unit) =>
        unit.notes.map((note) => note.id)
      )
    );

  const semesterMcqIds =
    semester.subjects.flatMap((subject) =>
      subject.units.flatMap((unit) =>
        unit.mcqs.map((mcq) => mcq.id)
      )
    );

  const semesterPyqIds =
    semester.subjects.flatMap((subject) =>
      subject.units.flatMap((unit) =>
        unit.pyqs.map((pyq) => pyq.id)
      )
    );

  // -----------------------------------
  // GET USER PROGRESS
  // -----------------------------------

  const [
    completedTopicProgress,
    completedNoteProgress,
    completedMcqProgress,
    completedPyqProgress,
  ] = await Promise.all([
    // Topics
    semesterTopicIds.length > 0
      ? prisma.topicProgress.findMany({
          where: {
            userId: session.userId,
            completed: true,
            topicId: {
              in: semesterTopicIds,
            },
          },
          select: {
            topicId: true,
          },
        })
      : Promise.resolve([]),

    // Notes
    semesterNoteIds.length > 0
      ? prisma.noteProgress.findMany({
          where: {
            userId: session.userId,
            completed: true,
            noteId: {
              in: semesterNoteIds,
            },
          },
          select: {
            noteId: true,
          },
        })
      : Promise.resolve([]),

    // MCQs
    semesterMcqIds.length > 0
      ? prisma.mCQProgress.findMany({
          where: {
            userId: session.userId,
            attempted: true,
            mcqId: {
              in: semesterMcqIds,
            },
          },
          select: {
            mcqId: true,
          },
        })
      : Promise.resolve([]),

    // PYQs
    semesterPyqIds.length > 0
      ? prisma.pYQProgress.findMany({
          where: {
            userId: session.userId,
            completed: true,
            pyqId: {
              in: semesterPyqIds,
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

  const completedMcqIds = new Set(
    completedMcqProgress.map(
      (progress) => progress.mcqId
    )
  );

  const completedPyqIds = new Set(
    completedPyqProgress.map(
      (progress) => progress.pyqId
    )
  );

  // -----------------------------------
  // SEMESTER OVERALL PROGRESS
  // -----------------------------------

  const totalSemesterResources =
    semesterTopicIds.length +
    semesterNoteIds.length +
    semesterMcqIds.length +
    semesterPyqIds.length;

  const completedSemesterResources =
    completedTopicIds.size +
    completedNoteIds.size +
    completedMcqIds.size +
    completedPyqIds.size;

  const semesterProgress =
    totalSemesterResources > 0
      ? Math.round(
          (completedSemesterResources /
            totalSemesterResources) *
            100
        )
      : 0;

  const isSemesterComplete =
    semesterProgress === 100 &&
    totalSemesterResources > 0;

  // -----------------------------------
  // UI
  // -----------------------------------

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Student Navigation */}
      <StudentNavbar role={session?.role} />

      {/* Main Content */}
      <main className="px-6 py-12">
        <div className="mx-auto max-w-6xl">
          {/* Back Button */}
          <Link
            href="/dashboard"
            className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
          >
            ← Back to Dashboard
          </Link>

          {/* Semester Header */}
          <div className="mt-8">
            <p className="text-sm font-medium text-blue-400">
              LPUIANS
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              {semester.title}
            </h1>

            <p className="mt-3 text-slate-400">
              Select a subject to start learning and
              track your progress.
            </p>
          </div>

          {/* Semester Progress */}
          <section
            className={`mt-10 rounded-3xl border p-6 sm:p-8 glass-panel ${
              isSemesterComplete
                ? "border-green-500/20 bg-gradient-to-br from-green-500/10 via-slate-900/50 to-transparent"
                : "border-blue-500/20 bg-gradient-to-br from-blue-600/10 via-slate-900/50 to-transparent"
            }`}
          >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p
                  className={`text-sm font-semibold ${
                    isSemesterComplete
                      ? "text-green-400"
                      : "text-blue-400"
                  }`}
                >
                  Semester Progress
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  Your Learning Progress
                </h2>

                <p className="mt-3 text-sm text-slate-400">
                  {completedSemesterResources} of{" "}
                  {totalSemesterResources} learning
                  resources completed
                </p>
              </div>

              <div className="shrink-0">
                <p
                  className={`text-5xl font-bold ${
                    isSemesterComplete
                      ? "text-green-400"
                      : "text-blue-400"
                  }`}
                >
                  {semesterProgress}%
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-7 h-3 overflow-hidden rounded-full bg-white/10">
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

            {/* Resource Breakdown */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {/* Topics */}
              <div className="rounded-xl border border-white/10 p-4 glass-panel">
                <p className="text-xs text-slate-500">
                  Topics
                </p>

                <p className="mt-1 font-bold text-slate-200">
                  {completedTopicIds.size} /{" "}
                  {semesterTopicIds.length}
                </p>
              </div>

              {/* Notes */}
              <div className="rounded-xl border border-white/10 p-4 glass-panel">
                <p className="text-xs text-slate-500">
                  Notes
                </p>

                <p className="mt-1 font-bold text-slate-200">
                  {completedNoteIds.size} /{" "}
                  {semesterNoteIds.length}
                </p>
              </div>

              {/* MCQs */}
              <div className="rounded-xl border border-white/10 p-4 glass-panel">
                <p className="text-xs text-slate-500">
                  MCQs
                </p>

                <p className="mt-1 font-bold text-slate-200">
                  {completedMcqIds.size} /{" "}
                  {semesterMcqIds.length}
                </p>
              </div>

              {/* PYQs */}
              <div className="rounded-xl border border-white/10 p-4 glass-panel">
                <p className="text-xs text-slate-500">
                  PYQs
                </p>

                <p className="mt-1 font-bold text-slate-200">
                  {completedPyqIds.size} /{" "}
                  {semesterPyqIds.length}
                </p>
              </div>
            </div>

            {/* Complete Message */}
            {isSemesterComplete && (
              <p className="mt-5 text-sm font-semibold text-green-400">
                🎉 Excellent! You have completed all
                available learning resources in this
                semester.
              </p>
            )}
          </section>

          {/* Subject Section Header */}
          <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-blue-400">
                Subjects
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Choose a Subject
              </h2>
            </div>

            <p className="text-sm text-slate-500">
              {semester.subjects.length}{" "}
              {semester.subjects.length === 1
                ? "subject"
                : "subjects"}{" "}
              available
            </p>
          </div>

          {/* Subject Cards */}
          {semester.subjects.length > 0 && (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {semester.subjects.map(
                (subject) => {
                  // -------------------------
                  // SUBJECT RESOURCE IDs
                  // -------------------------

                  const subjectTopicIds =
                    subject.units.flatMap(
                      (unit) =>
                        unit.topics.map(
                          (topic) => topic.id
                        )
                    );

                  const subjectNoteIds =
                    subject.units.flatMap(
                      (unit) =>
                        unit.notes.map(
                          (note) => note.id
                        )
                    );

                  const subjectMcqIds =
                    subject.units.flatMap(
                      (unit) =>
                        unit.mcqs.map(
                          (mcq) => mcq.id
                        )
                    );

                  const subjectPyqIds =
                    subject.units.flatMap(
                      (unit) =>
                        unit.pyqs.map(
                          (pyq) => pyq.id
                        )
                    );

                  // -------------------------
                  // COMPLETED RESOURCES
                  // -------------------------

                  const completedSubjectTopics =
                    subjectTopicIds.filter(
                      (id) =>
                        completedTopicIds.has(id)
                    ).length;

                  const completedSubjectNotes =
                    subjectNoteIds.filter(
                      (id) =>
                        completedNoteIds.has(id)
                    ).length;

                  const completedSubjectMcqs =
                    subjectMcqIds.filter(
                      (id) =>
                        completedMcqIds.has(id)
                    ).length;

                  const completedSubjectPyqs =
                    subjectPyqIds.filter(
                      (id) =>
                        completedPyqIds.has(id)
                    ).length;

                  // -------------------------
                  // SUBJECT TOTALS
                  // -------------------------

                  const totalSubjectResources =
                    subjectTopicIds.length +
                    subjectNoteIds.length +
                    subjectMcqIds.length +
                    subjectPyqIds.length;

                  const completedSubjectResources =
                    completedSubjectTopics +
                    completedSubjectNotes +
                    completedSubjectMcqs +
                    completedSubjectPyqs;

                  const subjectProgress =
                    totalSubjectResources > 0
                      ? Math.round(
                          (completedSubjectResources /
                            totalSubjectResources) *
                            100
                        )
                      : 0;

                  const isSubjectComplete =
                    subjectProgress === 100 &&
                    totalSubjectResources > 0;

                  return (
                    <Link
                      key={subject.id}
                      href={`/subject/${encodeURIComponent(
                        subject.code
                      )}`}
                      className={`group flex flex-col rounded-2xl border p-6 transition glass-panel-interactive ${
                        isSubjectComplete
                          ? "border-green-500/20 bg-green-500/[0.04] hover:border-green-500/50"
                          : "border-white/10 hover:border-blue-500/50"
                      }`}
                    >
                      {/* Subject Header */}
                      <div className="flex items-start justify-between gap-4">
                        <p
                          className={`text-sm font-semibold ${
                            isSubjectComplete
                              ? "text-green-400"
                              : "text-blue-400"
                          }`}
                        >
                          {subject.code}
                        </p>

                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                            isSubjectComplete
                              ? "border-green-500/20 bg-green-500/10 text-green-400"
                              : "border-blue-500/20 bg-blue-500/10 text-blue-400"
                          }`}
                        >
                          {isSubjectComplete
                            ? `✓ ${subjectProgress}%`
                            : `${subjectProgress}%`}
                        </span>
                      </div>

                      {/* Subject Name */}
                      <h2
                        className={`mt-3 text-xl font-bold transition ${
                          isSubjectComplete
                            ? "text-green-400"
                            : "group-hover:text-blue-400"
                        }`}
                      >
                        {subject.name}
                      </h2>

                      {/* Subject Description */}
                      {subject.description && (
                        <p className="mt-3 text-sm leading-6 text-slate-400">
                          {subject.description}
                        </p>
                      )}

                      {/* Subject Progress */}
                      <div className="mt-6">
                        <div className="flex items-center justify-between gap-4">
                          <p className="text-xs text-slate-500">
                            Overall Progress
                          </p>

                          <p
                            className={`text-xs font-semibold ${
                              isSubjectComplete
                                ? "text-green-400"
                                : "text-slate-400"
                            }`}
                          >
                            {completedSubjectResources} /{" "}
                            {totalSubjectResources}
                          </p>
                        </div>

                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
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
                      </div>

                      {/* Resource Breakdown */}
                      {totalSubjectResources > 0 && (
                        <div className="mt-5 grid grid-cols-2 gap-2">
                          <div className="rounded-lg bg-slate-950/40 p-3">
                            <p className="text-xs text-slate-500">
                              Topics
                            </p>

                            <p className="mt-1 text-sm font-semibold">
                              {completedSubjectTopics} /{" "}
                              {subjectTopicIds.length}
                            </p>
                          </div>

                          <div className="rounded-lg bg-slate-950/40 p-3">
                            <p className="text-xs text-slate-500">
                              Notes
                            </p>

                            <p className="mt-1 text-sm font-semibold">
                              {completedSubjectNotes} /{" "}
                              {subjectNoteIds.length}
                            </p>
                          </div>

                          <div className="rounded-lg bg-slate-950/40 p-3">
                            <p className="text-xs text-slate-500">
                              MCQs
                            </p>

                            <p className="mt-1 text-sm font-semibold">
                              {completedSubjectMcqs} /{" "}
                              {subjectMcqIds.length}
                            </p>
                          </div>

                          <div className="rounded-lg bg-slate-950/40 p-3">
                            <p className="text-xs text-slate-500">
                              PYQs
                            </p>

                            <p className="mt-1 text-sm font-semibold">
                              {completedSubjectPyqs} /{" "}
                              {subjectPyqIds.length}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Open Subject */}
                      <p
                        className={`mt-auto pt-6 text-sm font-medium ${
                          isSubjectComplete
                            ? "text-green-400"
                            : "text-blue-400"
                        }`}
                      >
                        {isSubjectComplete
                          ? "Open Subject · Completed ✓"
                          : "Open Subject →"}
                      </p>
                    </Link>
                  );
                }
              )}
            </div>
          )}

          {/* No Subjects */}
          {semester.subjects.length === 0 && (
            <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
              <p className="text-slate-400">
                No subjects have been added to this
                semester yet.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}