import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import { resolveUserElectives } from "@/lib/curriculumResolver";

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
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { programCode: true, role: true },
  });

  if (!user) {
    redirect("/");
  }

  if (!user.programCode && user.role !== "ADMIN") {
    redirect("/onboarding");
  }

  // Ensure auto-resolved electives are synced in database before auth checks
  if (user.role !== "ADMIN" && user.programCode) {
    await resolveUserElectives(session.userId, user.programCode);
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

  // Authorization check (bypassed for ADMINs)
  if (user.role !== "ADMIN") {
    const isCompulsory = await prisma.programSubject.findFirst({
      where: {
        programCode: user.programCode!,
        subjectId: subject.id,
        type: "COMPULSORY" as const,
      },
    });

    const isSelectedElective = await prisma.userElectiveSelection.findFirst({
      where: {
        userId: session.userId,
        subjectId: subject.id,
      },
    });

    if (!isCompulsory && !isSelectedElective) {
      redirect("/dashboard");
    }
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
    <div className="min-h-screen text-white">
      <StudentNavbar role={session?.role} />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-6xl">
          {/* Back Button */}
          <Link
            href={`/semester/${subject.semester.number}`}
            className="text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300 flex items-center gap-1.5"
          >
            ← Back to {subject.semester.title}
          </Link>

          {/* ===================================
              SUBJECT HEADER
          =================================== */}

          <section
            className={`mt-10 overflow-hidden rounded-3xl border p-8 sm:p-10 shadow-2xl relative ${
              isSubjectComplete
                ? "border-green-500/20 bg-green-500/[0.03]"
                : "border-white/10 bg-[#0B1220]/60"
            }`}
          >
            <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between relative z-10">

              <div className="max-w-3xl">
                <p
                  className={`text-xs font-bold uppercase tracking-wider ${
                    isSubjectComplete ? "text-green-400" : "text-blue-400"
                  }`}
                >
                  {subject.code}
                </p>

                <h1 className="mt-3 text-4xl font-black text-white sm:text-5xl">
                  {subject.name}
                </h1>

                <p className="mt-2 text-xs text-slate-400 font-semibold">
                  {subject.semester.title}
                </p>

                {subject.description && (
                  <p className="mt-6 max-w-3xl leading-relaxed text-slate-300 text-xs font-medium">
                    {subject.description}
                  </p>
                )}
              </div>

              {/* Header Statistics */}
              <div className="grid shrink-0 grid-cols-2 gap-3">

                <div className="min-w-32 rounded-xl border border-white/5 bg-white/5 p-5 text-center shadow-inner">
                  <p className="text-[10px] uppercase font-bold text-slate-500">
                    Resources
                  </p>

                  <p className="mt-2 text-3xl font-black text-white">
                    {totalResources}
                  </p>
                </div>

                <div className="min-w-32 rounded-xl border border-white/5 bg-white/5 p-5 text-center shadow-inner">
                  <p className="text-[10px] uppercase font-bold text-slate-500">
                    Progress
                  </p>

                  <p
                    className={`mt-2 text-3xl font-black ${
                      isSubjectComplete ? "text-emerald-400" : "text-blue-400"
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

          <section className="mt-8 rounded-2xl border border-white/10 bg-[#0B1220]/60 p-6 sm:p-8 shadow-2xl relative">
            <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between relative z-10">

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
                  Subject Progress
                </p>

                <h2 className="mt-2 text-2xl font-bold text-white">
                  Your Overall Progress
                </h2>

                <p className="mt-2 text-xs text-slate-400 font-semibold">
                  {completedResources} of {totalResources} resources completed
                </p>
              </div>

              <p
                className={`text-5xl font-black ${
                  isSubjectComplete ? "text-emerald-400" : "text-blue-400"
                }`}
              >
                {subjectProgress}%
              </p>

            </div>

            {/* Progress Bar */}
            <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-950 border border-white/5 relative z-10">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isSubjectComplete ? "bg-green-500 shadow-[0_0_12px_rgba(16,185,129,0.3)]" : "bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.3)]"
                }`}
                style={{
                  width: `${subjectProgress}%`,
                }}
              />
            </div>

            {/* Resource Breakdown */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 relative z-10">
              {/* Topics */}
              <div className="rounded-xl border border-white/5 bg-white/5 p-4 text-center shadow-inner">
                <p className="text-[10px] uppercase font-bold text-slate-500">Topics</p>
                <p className="mt-1.5 text-lg font-black text-white">
                  {completedTopicIds.size} / {allTopicIds.length}
                </p>
              </div>

              {/* Notes */}
              <div className="rounded-xl border border-white/5 bg-white/5 p-4 text-center shadow-inner">
                <p className="text-[10px] uppercase font-bold text-slate-500">Notes</p>
                <p className="mt-1.5 text-lg font-black text-white">
                  {completedNoteIds.size} / {allNoteIds.length}
                </p>
              </div>

              {/* MCQs */}
              <div className="rounded-xl border border-white/5 bg-white/5 p-4 text-center shadow-inner">
                <p className="text-[10px] uppercase font-bold text-slate-500">MCQs</p>
                <p className="mt-1.5 text-lg font-black text-white">
                  {completedMCQIds.size} / {allMCQIds.length}
                </p>
              </div>

              {/* PYQs */}
              <div className="rounded-xl border border-white/5 bg-white/5 p-4 text-center shadow-inner">
                <p className="text-[10px] uppercase font-bold text-slate-500">PYQs</p>
                <p className="mt-1.5 text-lg font-black text-white">
                  {completedPYQIds.size} / {allPYQIds.length}
                </p>
              </div>
            </div>

          </section>

          {/* ===================================
              UNITS SECTION
          =================================== */}

          <section className="mt-12">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-white/5 pb-4">

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
                  Study Content
                </p>

                <h2 className="mt-2 text-3xl font-bold text-white">
                  Course Units
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Select a unit to access topics, notes, MCQs and previous year questions.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-900/40 px-5 py-3 shadow-inner text-right">
                <p className="text-[10px] uppercase font-bold text-slate-500">
                  Total Units
                </p>

                <p className="mt-1 text-2xl font-black text-white">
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
                  const unitTopicIds = unit.topics.map((topic) => topic.id);
                  const unitNoteIds = unit.notes.map((note) => note.id);
                  const unitMCQIds = unit.mcqs.map((mcq) => mcq.id);
                  const unitPYQIds = unit.pyqs.map((pyq) => pyq.id);

                  const unitTotalResources = unitTopicIds.length + unitNoteIds.length + unitMCQIds.length + unitPYQIds.length;

                  const unitCompletedTopics = unitTopicIds.filter((id) => completedTopicIds.has(id)).length;
                  const unitCompletedNotes = unitNoteIds.filter((id) => completedNoteIds.has(id)).length;
                  const unitCompletedMCQs = unitMCQIds.filter((id) => completedMCQIds.has(id)).length;
                  const unitCompletedPYQs = unitPYQIds.filter((id) => completedPYQIds.has(id)).length;

                  const unitCompletedResources = unitCompletedTopics + unitCompletedNotes + unitCompletedMCQs + unitCompletedPYQs;

                  const unitProgress = unitTotalResources > 0 ? Math.round((unitCompletedResources / unitTotalResources) * 100) : 0;
                  const isUnitComplete = unitProgress === 100 && unitTotalResources > 0;

                  return (
                    <Link
                      key={unit.id}
                      href={`/unit/${unit.id}`}
                      className={`group flex flex-col rounded-2xl border p-6 transition duration-200 arch-card-interactive ${
                        isUnitComplete
                          ? "border-green-500/30 bg-green-500/[0.03] hover:border-green-500/50 shadow-md shadow-green-500/[0.02]"
                          : "border-white/10 bg-[#0B1220]/40 hover:border-blue-500/30 shadow-md"
                      }`}
                    >

                      {/* Unit Header */}
                      <div className="flex items-start justify-between gap-4">

                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-xl text-lg font-black transition ${
                            isUnitComplete
                              ? "bg-green-500/10 text-green-400 border border-green-500/20"
                              : "bg-white/5 text-blue-400 border border-white/10 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600"
                          }`}
                        >
                          {isUnitComplete ? "✓" : unit.number}
                        </div>

                        <span
                          className={`rounded-full border px-3 py-1 text-[10px] font-bold ${
                            isUnitComplete
                              ? "border-green-500/20 bg-green-500/10 text-green-400"
                              : "border-white/10 bg-white/5 text-slate-300"
                          }`}
                        >
                          {unitTotalResources} {unitTotalResources === 1 ? "Resource" : "Resources"}
                        </span>

                      </div>

                      {/* Unit Information */}
                      <div className="mt-5">

                        <p
                          className={`text-[10px] font-bold uppercase tracking-wider ${
                            isUnitComplete ? "text-green-400" : "text-blue-400"
                          }`}
                        >
                          Unit {unit.number}
                        </p>

                        <h3
                          className={`mt-2 text-lg font-bold transition ${
                            isUnitComplete ? "text-green-400" : "group-hover:text-blue-400 text-white"
                          }`}
                        >
                          {unit.title}
                        </h3>

                        {unit.description && (
                          <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-400">
                            {unit.description}
                          </p>
                        )}

                      </div>

                      {/* ===================================
                          UNIT PROGRESS
                      =================================== */}

                      <div className="mt-6 rounded-2xl border border-white/5 bg-slate-950/40 p-4 shadow-inner">

                        <div className="flex items-center justify-between gap-4">

                          <p className="text-[10px] uppercase font-bold text-slate-500">
                            Unit Progress
                          </p>

                          <p
                            className={`text-xs font-bold ${
                              isUnitComplete ? "text-green-400" : "text-blue-400"
                            }`}
                          >
                            {unitProgress}%
                          </p>

                        </div>

                        <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-slate-950 border border-white/5">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isUnitComplete ? "bg-green-500" : "bg-blue-500"
                            }`}
                            style={{
                              width: `${unitProgress}%`,
                            }}
                          />
                        </div>

                        <p className="mt-2.5 text-[10px] text-slate-500 font-semibold">
                          {unitCompletedResources} of {unitTotalResources} resources completed
                        </p>

                      </div>

                      {/* ===================================
                          CONTENT COUNTS
                      =================================== */}

                      <div className="mt-6 grid grid-cols-2 gap-2 text-slate-300">

                        <div className="rounded-xl border border-white/5 bg-white/5 p-3 shadow-inner">
                          <p className="text-[9px] uppercase font-bold text-slate-500">
                            Topics
                          </p>

                          <p className="mt-1 text-xs font-bold text-white">
                            {unitCompletedTopics} / {unit._count.topics}
                          </p>
                        </div>

                        <div className="rounded-xl border border-white/5 bg-white/5 p-3 shadow-inner">
                          <p className="text-[9px] uppercase font-bold text-slate-500">
                            Notes
                          </p>

                          <p className="mt-1 text-xs font-bold text-white">
                            {unitCompletedNotes} / {unit._count.notes}
                          </p>
                        </div>

                        <div className="rounded-xl border border-white/5 bg-white/5 p-3 shadow-inner">
                          <p className="text-[9px] uppercase font-bold text-slate-500">
                            MCQs
                          </p>

                          <p className="mt-1 text-xs font-bold text-white">
                            {unitCompletedMCQs} / {unit._count.mcqs}
                          </p>
                        </div>

                        <div className="rounded-xl border border-white/5 bg-white/5 p-3 shadow-inner">
                          <p className="text-[9px] uppercase font-bold text-slate-500">
                            PYQs
                          </p>

                          <p className="mt-1 text-xs font-bold text-white">
                            {unitCompletedPYQs} / {unit._count.pyqs}
                          </p>
                        </div>

                      </div>

                      {/* Open Unit */}
                      <p
                        className={`mt-6 text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${
                          isUnitComplete ? "text-green-400" : "text-blue-400 group-hover:text-blue-300"
                        }`}
                      >
                        {isUnitComplete ? "Open Unit · Completed ✓" : "Open Unit →"}
                      </p>

                    </Link>
                  );
                })}

              </div>
            )}

            {/* No Units */}
            {subject.units.length === 0 && (
              <div className="mt-8 rounded-2xl border border-dashed border-white/10 p-12 text-center bg-white/[0.01]">

                <h3 className="text-base font-bold text-white">
                  No Units Available
                </h3>

                <p className="mt-2 text-xs text-slate-500">
                  Units have not been added to this subject yet.
                </p>

              </div>
            )}

          </section>

        </div>
      </main>
    </div>
  );
}