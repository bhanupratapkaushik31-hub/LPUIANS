import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { BookOpen, NotebookText, BrainCircuit, Files, CheckCircle } from "lucide-react";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import { resolveUserElectives } from "@/lib/curriculumResolver";

type UnitPageProps = {
  params: Promise<{
    unitId: string;
  }>;
};

export default async function UnitPage({
  params,
}: UnitPageProps) {
  // -----------------------------------
  // GET UNIT ID
  // -----------------------------------

  const { unitId } = await params;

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

  // -----------------------------------
  // GET UNIT + ALL RESOURCE IDS
  // -----------------------------------

  const unit = await prisma.unit.findUnique({
    where: {
      id: unitId,
    },
    include: {
      subject: {
        include: {
          semester: true,
        },
      },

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
  });

  if (!unit) {
    notFound();
  }

  // Authorization check (bypassed for ADMINs)
  if (user.role !== "ADMIN") {
    const isCompulsory = await prisma.programSubject.findFirst({
      where: {
        programCode: user.programCode!,
        subjectId: unit.subjectId,
        type: "COMPULSORY" as const,
      },
    });

    const isSelectedElective = await prisma.userElectiveSelection.findFirst({
      where: {
        userId: session.userId,
        subjectId: unit.subjectId,
      },
    });

    if (!isCompulsory && !isSelectedElective) {
      redirect("/dashboard");
    }
  }

  // -----------------------------------
  // RESOURCE IDS
  // -----------------------------------

  const topicIds = unit.topics.map(
    (topic) => topic.id
  );

  const noteIds = unit.notes.map(
    (note) => note.id
  );

  const mcqIds = unit.mcqs.map(
    (mcq) => mcq.id
  );

  const pyqIds = unit.pyqs.map(
    (pyq) => pyq.id
  );

  // -----------------------------------
  // GET ALL USER PROGRESS
  // -----------------------------------

  const [
    completedTopicProgress,
    completedNoteProgress,
    completedMCQProgress,
    completedPYQProgress,
  ] = await Promise.all([
    // TOPICS
    topicIds.length > 0
      ? prisma.topicProgress.findMany({
          where: {
            userId: session.userId,
            completed: true,
            topicId: {
              in: topicIds,
            },
          },
          select: {
            topicId: true,
          },
        })
      : Promise.resolve([]),

    // NOTES
    noteIds.length > 0
      ? prisma.noteProgress.findMany({
          where: {
            userId: session.userId,
            completed: true,
            noteId: {
              in: noteIds,
            },
          },
          select: {
            noteId: true,
          },
        })
      : Promise.resolve([]),

    // MCQS
    mcqIds.length > 0
      ? prisma.mCQProgress.findMany({
          where: {
            userId: session.userId,
            attempted: true,
            mcqId: {
              in: mcqIds,
            },
          },
          select: {
            mcqId: true,
          },
        })
      : Promise.resolve([]),

    // PYQS
    pyqIds.length > 0
      ? prisma.pYQProgress.findMany({
          where: {
            userId: session.userId,
            completed: true,
            pyqId: {
              in: pyqIds,
            },
          },
          select: {
            pyqId: true,
          },
        })
      : Promise.resolve([]),
  ]);

  // ===================================
  // TOPIC PROGRESS
  // ===================================

  const totalTopics =
    unit._count.topics;

  const completedTopics =
    completedTopicProgress.length;

  const topicProgress =
    totalTopics > 0
      ? Math.round(
          (completedTopics / totalTopics) * 100
        )
      : 0;

  // ===================================
  // NOTE PROGRESS
  // ===================================

  const totalNotes =
    unit._count.notes;

  const completedNotes =
    completedNoteProgress.length;

  const noteProgress =
    totalNotes > 0
      ? Math.round(
          (completedNotes / totalNotes) * 100
        )
      : 0;

  // ===================================
  // MCQ PROGRESS
  // ===================================

  const totalMCQs =
    unit._count.mcqs;

  const completedMCQs =
    completedMCQProgress.length;

  const mcqProgress =
    totalMCQs > 0
      ? Math.round(
          (completedMCQs / totalMCQs) * 100
        )
      : 0;

  // ===================================
  // PYQ PROGRESS
  // ===================================

  const totalPYQs =
    unit._count.pyqs;

  const completedPYQs =
    completedPYQProgress.length;

  const pyqProgress =
    totalPYQs > 0
      ? Math.round(
          (completedPYQs / totalPYQs) * 100
        )
      : 0;

  // ===================================
  // OVERALL UNIT PROGRESS
  // ===================================

  const totalTrackableResources =
    totalTopics +
    totalNotes +
    totalMCQs +
    totalPYQs;

  const completedTrackableResources =
    completedTopics +
    completedNotes +
    completedMCQs +
    completedPYQs;

  const unitProgress =
    totalTrackableResources > 0
      ? Math.round(
          (completedTrackableResources /
            totalTrackableResources) *
            100
        )
      : 0;

  // Total resources available
  const totalResources =
    totalTrackableResources;

  // ===================================
  // RESOURCE CARDS
  // ===================================

  const resources = [
    {
      title: "Topics",
      description: "Study the concepts and detailed learning content of this unit.",
      icon: BookOpen,
      count: totalTopics,
      countLabel: totalTopics === 1 ? "Topic" : "Topics",
      href: `/unit/${unit.id}/topics`,
      action: "Explore Topics",
      progress: topicProgress,
      completed: completedTopics,
      total: totalTopics,
    },
    {
      title: "Notes",
      description: "Read study notes and access learning material for this unit.",
      icon: NotebookText,
      count: totalNotes,
      countLabel: totalNotes === 1 ? "Note" : "Notes",
      href: `/unit/${unit.id}/notes`,
      action: "View Notes",
      progress: noteProgress,
      completed: completedNotes,
      total: totalNotes,
    },
    {
      title: "MCQ Practice",
      description: "Test your understanding with multiple-choice practice questions.",
      icon: BrainCircuit,
      count: totalMCQs,
      countLabel: totalMCQs === 1 ? "Question" : "Questions",
      href: `/unit/${unit.id}/mcqs`,
      action: "Start Practice",
      progress: mcqProgress,
      completed: completedMCQs,
      total: totalMCQs,
    },
    {
      title: "Previous Year Questions",
      description: "Practice previous year questions and prepare for examinations.",
      icon: Files,
      count: totalPYQs,
      countLabel: totalPYQs === 1 ? "Paper" : "Papers",
      href: `/unit/${unit.id}/pyqs`,
      action: "View PYQs",
      progress: pyqProgress,
      completed: completedPYQs,
      total: totalPYQs,
    },
  ];

  const isUnitComplete = unitProgress === 100 && totalTrackableResources > 0;

  return (
    <div className="min-h-screen text-white">
      <StudentNavbar role={session?.role} />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-6xl">

          {/* Back Button */}
          <Link
            href={`/subject/${encodeURIComponent(unit.subject.code)}`}
            className="text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300 flex items-center gap-1.5"
          >
            ← Back to {unit.subject.code}
          </Link>

          {/* UNIT HEADER */}
          <section className={`mt-8 overflow-hidden rounded-3xl border p-7 sm:p-10 shadow-2xl relative ${
            isUnitComplete ? "border-green-500/20 bg-green-500/[0.03]" : "border-white/10 bg-[#0B1220]/60"
          }`}>
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between relative z-10">

              <div className="max-w-3xl">
                <p className={`text-xs font-bold uppercase tracking-wider ${isUnitComplete ? "text-green-400" : "text-blue-400"}`}>
                  {unit.subject.code} · {unit.subject.semester.title}
                </p>

                <h1 className="mt-3 text-4xl font-black text-white sm:text-5xl">
                  Unit {unit.number}: {unit.title}
                </h1>

                <p className="mt-4 max-w-2xl text-xs leading-relaxed text-slate-400">
                  {unit.description || "Explore topics, notes, MCQ practice and previous year questions for this unit."}
                </p>
              </div>

              {/* Unit Stats */}
              <div className="grid shrink-0 grid-cols-2 gap-3">
                <div className="min-w-28 rounded-xl border border-white/5 bg-white/5 p-5 text-center shadow-inner">
                  <p className="text-[10px] uppercase font-bold text-slate-500">Resources</p>
                  <p className="mt-2 text-3xl font-black text-white">{totalResources}</p>
                </div>
                <div className="min-w-28 rounded-xl border border-white/5 bg-white/5 p-5 text-center shadow-inner">
                  <p className="text-[10px] uppercase font-bold text-slate-500">Progress</p>
                  <p className={`mt-2 text-3xl font-black ${isUnitComplete ? "text-emerald-400" : "text-blue-400"}`}>
                    {unitProgress}%
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* OVERALL UNIT PROGRESS */}
          <section className={`mt-6 rounded-2xl border p-6 sm:p-8 shadow-xl relative ${
            isUnitComplete ? "border-green-500/20 bg-green-500/[0.03]" : "border-white/10 bg-[#0B1220]/50"
          }`}>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wider ${isUnitComplete ? "text-green-400" : "text-blue-400"}`}>
                  Unit Progress
                </p>
                <h2 className="mt-2 text-2xl font-bold text-white">Your Overall Unit Progress</h2>
                <p className="mt-1 text-xs text-slate-400 font-semibold">
                  {completedTrackableResources} of {totalTrackableResources} resources completed
                </p>
              </div>
              <p className={`text-4xl font-black ${isUnitComplete ? "text-emerald-400" : "text-blue-400"}`}>
                {unitProgress}%
              </p>
            </div>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-950 border border-white/5">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isUnitComplete ? "bg-green-500 shadow-[0_0_12px_rgba(16,185,129,0.3)]" : "bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.3)]"
                }`}
                style={{ width: `${unitProgress}%` }}
              />
            </div>

            {isUnitComplete && (
              <p className="mt-4 text-xs font-bold text-green-400">
                🎉 Excellent! You have completed all resources in this unit.
              </p>
            )}
          </section>

          {/* LEARNING RESOURCES */}
          <section className="mt-12">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-white/5 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-400">Study Resources</p>
                <h2 className="mt-2 text-3xl font-bold text-white">What would you like to study?</h2>
                <p className="mt-1 text-xs text-slate-400">Choose a resource type to continue learning.</p>
              </div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                {totalResources} {totalResources === 1 ? "resource" : "resources"} available
              </p>
            </div>

            {/* RESOURCE CARDS */}
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {resources.map((resource) => {
                const isComplete = resource.progress === 100 && resource.total > 0;

                return (
                  <Link
                    key={resource.title}
                    href={resource.href}
                    className={`group flex min-h-56 flex-col rounded-2xl border p-6 transition duration-200 arch-card-interactive sm:p-8 ${
                      isComplete
                        ? "border-green-500/30 bg-green-500/[0.03] hover:border-green-500/50"
                        : "border-white/10 bg-[#0B1220]/40 hover:border-blue-500/30"
                    }`}
                  >
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div className={`flex h-14 w-14 items-center justify-center rounded-2xl border transition ${
                        isComplete
                          ? "bg-green-500/10 text-green-400 border-green-500/20"
                          : "bg-white/5 border-white/10 group-hover:bg-blue-600/20 group-hover:border-blue-500/30 text-blue-400"
                      }`}>
                        {isComplete ? (
                          <CheckCircle className="h-6 w-6 text-green-400" />
                        ) : (
                          <resource.icon className="h-6 w-6" />
                        )}
                      </div>
                      <span className={`rounded-full border px-3 py-1 text-[10px] font-bold ${
                        isComplete
                          ? "border-green-500/20 bg-green-500/10 text-green-400"
                          : "border-white/10 bg-white/5 text-slate-300"
                      }`}>
                        {resource.count} {resource.countLabel}
                      </span>
                    </div>

                    {/* Card Content */}
                    <h3 className={`mt-6 text-2xl font-bold transition ${
                      isComplete ? "text-green-400" : "group-hover:text-blue-400 text-white"
                    }`}>
                      {resource.title}
                    </h3>
                    <p className="mt-2 max-w-lg text-xs leading-relaxed text-slate-400">{resource.description}</p>

                    {/* Progress Bar */}
                    <div className="mt-6">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-[10px] uppercase font-bold text-slate-500">Your Progress</p>
                        <p className={`text-[10px] font-bold ${isComplete ? "text-green-400" : "text-blue-400"}`}>
                          {resource.completed} / {resource.total} · {resource.progress}%
                        </p>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-950 border border-white/5">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${isComplete ? "bg-green-500" : "bg-blue-500"}`}
                          style={{ width: `${resource.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* CTA */}
                    <div className="mt-auto pt-7">
                      <p className={`text-xs font-bold uppercase tracking-wider ${
                        isComplete ? "text-green-400" : "text-blue-400 group-hover:text-blue-300"
                      }`}>
                        {isComplete ? `${resource.action} · Completed ✓` : `${resource.action} →`}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* RECOMMENDED LEARNING FLOW */}
          <section className="mt-12 rounded-3xl border border-white/10 bg-slate-900/40 p-6 sm:p-8 shadow-2xl relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
            <p className="text-xs font-bold uppercase tracking-wider text-blue-400 relative z-10">Recommended Learning Flow</p>
            <h2 className="mt-2 text-xl font-bold text-white relative z-10">Study → Revise → Practice → Prepare</h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 relative z-10">
              {[
                { number: "01", title: "Study Topics" },
                { number: "02", title: "Read Notes" },
                { number: "03", title: "Practice MCQs" },
                { number: "04", title: "Solve PYQs" },
              ].map((step) => (
                <div key={step.number} className="rounded-xl border border-white/10 bg-[#0B1220]/50 p-4 shadow-inner">
                  <p className="text-[10px] font-bold text-blue-400">{step.number}</p>
                  <p className="mt-2 text-sm font-bold text-white">{step.title}</p>
                </div>
              ))}
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}