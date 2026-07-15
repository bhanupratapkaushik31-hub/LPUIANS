import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import ElectiveSelectCard from "@/components/ElectiveSelectCard";
import {
  getPersonalizedSubjects,
  getUnresolvedBaskets,
  LANGUAGE_CONTINUATION_MAP,
} from "@/lib/curriculumResolver";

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

  const programCode = user.programCode || "";

  // 1. Fetch semester basic metadata
  const semesterData = await prisma.semester.findUnique({
    where: {
      number: semesterNumber,
    },
  });

  if (!semesterData) {
    notFound();
  }

  // 2. Fetch personalized subjects list for user and semester
  const subjects = user.role === "ADMIN"
    ? await prisma.subject.findMany({
        where: { semesterId: semesterData.id },
        orderBy: { code: "asc" },
        include: {
          units: {
            orderBy: { number: "asc" },
            include: {
              topics: { select: { id: true } },
              notes: { select: { id: true } },
              mcqs: { select: { id: true } },
              pyqs: { select: { id: true } },
            },
          },
        },
      })
    : await getPersonalizedSubjects(session.userId, programCode, semesterNumber);

  // Re-map to the `semester` variable used in subsequent parts of the page
  const semester = {
    ...semesterData,
    subjects,
  };

  // 3. Fetch unresolved elective baskets for this semester
  const unresolvedBaskets = user.role === "ADMIN"
    ? []
    : await getUnresolvedBaskets(session.userId, programCode, semesterNumber);

  // Recommend Language Elective 2 continuation based on Language Elective 1 choice
  const allUserSelections = await prisma.userElectiveSelection.findMany({
    where: { userId: session.userId },
    include: { subject: { select: { code: true } }, basket: true },
  });
  const sem2LangSelection = allUserSelections.find((s) => s.basket.code === "LANGUAGE_ELECTIVE_1");
  const sem2LangCode = sem2LangSelection?.subject.code || "";
  const lang2Recommendation = LANGUAGE_CONTINUATION_MAP[sem2LangCode] || "";

  const serializedPendingBaskets = unresolvedBaskets.map((b) => ({
    id: b.id,
    name: b.name,
    code: b.code,
    semesterId: b.semesterId,
    options: b.options.map((opt) => ({
      subjectId: opt.subject.id,
      subjectCode: opt.subject.code,
      subjectName: opt.subject.name,
    })),
    recommendation: b.code === "LANGUAGE_ELECTIVE_2" ? lang2Recommendation : undefined,
  }));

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
    <div className="min-h-screen text-white">
      <StudentNavbar role={session?.role} />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-6xl">
          {/* Back Button */}
          <Link
            href="/dashboard"
            className="text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300 flex items-center gap-1.5"
          >
            ← Back to Dashboard
          </Link>

          {/* Semester Header */}
          <div className="mt-8 border-b border-white/5 pb-5">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
              LPUIANS
            </p>

            <h1 className="mt-2 text-4xl font-black text-white">
              {semester.title}
            </h1>

            <p className="mt-2 text-xs text-slate-400 max-w-xl leading-relaxed">
              Select a subject to start learning and track your progress.
            </p>
          </div>

          {/* Semester Progress */}
          <section
            className={`mt-8 rounded-3xl border p-6 sm:p-8 shadow-2xl relative overflow-hidden ${
              isSemesterComplete
                ? "border-green-500/20 bg-green-500/[0.03]"
                : "border-white/10 bg-[#0B1220]/60"
            }`}
          >
            <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between relative z-10">
              <div>
                <p
                  className={`text-xs font-bold uppercase tracking-wider ${
                    isSemesterComplete ? "text-green-400" : "text-blue-400"
                  }`}
                >
                  Semester Progress
                </p>

                <h2 className="mt-2 text-2xl font-bold text-white">
                  Your Learning Progress
                </h2>

                <p className="mt-2 text-xs text-slate-400 font-semibold">
                  {completedSemesterResources} of {totalSemesterResources} learning resources completed
                </p>
              </div>

              <div className="shrink-0">
                <p
                  className={`text-5xl font-black ${
                    isSemesterComplete ? "text-green-400" : "text-blue-400"
                  }`}
                >
                  {semesterProgress}%
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-7 h-3 overflow-hidden rounded-full bg-slate-950 border border-white/5 relative z-10">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isSemesterComplete ? "bg-green-500 shadow-[0_0_12px_rgba(16,185,129,0.3)]" : "bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.3)]"
                }`}
                style={{
                  width: `${semesterProgress}%`,
                }}
              />
            </div>

            {/* Resource Breakdown */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 relative z-10">
              {/* Topics */}
              <div className="rounded-xl border border-white/5 bg-white/5 p-4 text-center shadow-inner">
                <p className="text-[10px] uppercase font-bold text-slate-400">Topics</p>
                <p className="mt-1.5 text-lg font-black text-white">
                  {completedTopicIds.size} / {semesterTopicIds.length}
                </p>
              </div>

              {/* Notes */}
              <div className="rounded-xl border border-white/5 bg-white/5 p-4 text-center shadow-inner">
                <p className="text-[10px] uppercase font-bold text-slate-400">Notes</p>
                <p className="mt-1.5 text-lg font-black text-white">
                  {completedNoteIds.size} / {semesterNoteIds.length}
                </p>
              </div>

              {/* MCQs */}
              <div className="rounded-xl border border-white/5 bg-white/5 p-4 text-center shadow-inner">
                <p className="text-[10px] uppercase font-bold text-slate-400">MCQs</p>
                <p className="mt-1.5 text-lg font-black text-white">
                  {completedMcqIds.size} / {semesterMcqIds.length}
                </p>
              </div>

              {/* PYQs */}
              <div className="rounded-xl border border-white/5 bg-white/5 p-4 text-center shadow-inner">
                <p className="text-[10px] uppercase font-bold text-slate-400">PYQs</p>
                <p className="mt-1.5 text-lg font-black text-white">
                  {completedPyqIds.size} / {semesterPyqIds.length}
                </p>
              </div>
            </div>

            {/* Complete Message */}
            {isSemesterComplete && (
              <p className="mt-5 text-xs font-bold text-green-400 relative z-10">
                🎉 Excellent! You have completed all available learning resources in this semester.
              </p>
            )}
          </section>

          {/* Subject Section Header */}
          <div className="mt-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-white/5 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
                Subjects
              </p>

              <h2 className="mt-2 text-2xl font-black text-white">
                Choose a Subject
              </h2>
            </div>

            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
              {semester.subjects.length} {semester.subjects.length === 1 ? "subject" : "subjects"} available
            </p>
          </div>

          {/* Subject Cards */}
          {(semester.subjects.length > 0 || serializedPendingBaskets.length > 0) && (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {semester.subjects.map((subject) => {
                const subjectTopicIds = subject.units.flatMap((unit) => unit.topics.map((topic) => topic.id));
                const subjectNoteIds = subject.units.flatMap((unit) => unit.notes.map((note) => note.id));
                const subjectMcqIds = subject.units.flatMap((unit) => unit.mcqs.map((mcq) => mcq.id));
                const subjectPyqIds = subject.units.flatMap((unit) => unit.pyqs.map((pyq) => pyq.id));

                const completedSubjectTopics = subjectTopicIds.filter((id) => completedTopicIds.has(id)).length;
                const completedSubjectNotes = subjectNoteIds.filter((id) => completedNoteIds.has(id)).length;
                const completedSubjectMcqs = subjectMcqIds.filter((id) => completedMcqIds.has(id)).length;
                const completedSubjectPyqs = subjectPyqIds.filter((id) => completedPyqIds.has(id)).length;

                const totalSubjectResources = subjectTopicIds.length + subjectNoteIds.length + subjectMcqIds.length + subjectPyqIds.length;
                const completedSubjectResources = completedSubjectTopics + completedSubjectNotes + completedSubjectMcqs + completedSubjectPyqs;
                const subjectProgress = totalSubjectResources > 0 ? Math.round((completedSubjectResources / totalSubjectResources) * 100) : 0;
                const isSubjectComplete = subjectProgress === 100 && totalSubjectResources > 0;

                return (
                  <Link
                    key={subject.id}
                    href={`/subject/${encodeURIComponent(subject.code)}`}
                    className={`group flex flex-col rounded-2xl border p-6 transition duration-200 arch-card-interactive ${
                      isSubjectComplete
                        ? "border-green-500/30 bg-green-500/[0.03] hover:border-green-500/50 shadow-md shadow-green-500/[0.02]"
                        : "border-white/10 bg-[#0B1220]/40 hover:border-blue-500/30 shadow-md"
                    }`}
                  >
                    {/* Subject Header */}
                    <div className="flex items-start justify-between gap-4">
                      <p className={`text-xs font-bold uppercase tracking-wider ${isSubjectComplete ? "text-green-400" : "text-blue-400"}`}>
                        {subject.code}
                      </p>

                      <span
                        className={`rounded-full border px-3 py-1 text-[10px] font-bold ${
                          isSubjectComplete
                            ? "border-green-500/20 bg-green-500/10 text-green-400"
                            : "border-white/10 bg-white/5 text-slate-300"
                        }`}
                      >
                        {isSubjectComplete ? `✓ ${subjectProgress}%` : `${subjectProgress}%`}
                      </span>
                    </div>

                    {/* Subject Name */}
                    <h2
                      className={`mt-3 text-lg font-bold transition ${
                        isSubjectComplete ? "text-green-400" : "group-hover:text-blue-400 text-white"
                      }`}
                    >
                      {subject.name}
                    </h2>

                    {/* Subject Description */}
                    {subject.description && (
                      <p className="mt-2 text-xs leading-relaxed text-slate-400">
                        {subject.description}
                      </p>
                    )}

                    {/* Subject Progress */}
                    <div className="mt-6">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-[10px] uppercase font-bold text-slate-500">Overall Progress</p>
                        <p className={`text-[10px] font-bold ${isSubjectComplete ? "text-green-400" : "text-slate-400"}`}>
                          {completedSubjectResources} / {totalSubjectResources}
                        </p>
                      </div>

                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-950 border border-white/5">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isSubjectComplete ? "bg-green-500" : "bg-blue-500"
                          }`}
                          style={{
                            width: `${subjectProgress}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Resource Breakdown */}
                    {totalSubjectResources > 0 && (
                      <div className="mt-5 grid grid-cols-2 gap-2 text-slate-300">
                        <div className="rounded-xl border border-white/5 bg-white/5 p-3 shadow-inner">
                          <p className="text-[9px] uppercase font-bold text-slate-500">Topics</p>
                          <p className="mt-1 text-xs font-bold text-white">
                            {completedSubjectTopics} / {subjectTopicIds.length}
                          </p>
                        </div>

                        <div className="rounded-xl border border-white/5 bg-white/5 p-3 shadow-inner">
                          <p className="text-[9px] uppercase font-bold text-slate-500">Notes</p>
                          <p className="mt-1 text-xs font-bold text-white">
                            {completedSubjectNotes} / {subjectNoteIds.length}
                          </p>
                        </div>

                        <div className="rounded-xl border border-white/5 bg-white/5 p-3 shadow-inner">
                          <p className="text-[9px] uppercase font-bold text-slate-500">MCQs</p>
                          <p className="mt-1 text-xs font-bold text-white">
                            {completedSubjectMcqs} / {subjectMcqIds.length}
                          </p>
                        </div>

                        <div className="rounded-xl border border-white/5 bg-white/5 p-3 shadow-inner">
                          <p className="text-[9px] uppercase font-bold text-slate-500">PYQs</p>
                          <p className="mt-1 text-xs font-bold text-white">
                            {completedSubjectPyqs} / {subjectPyqIds.length}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Open Subject */}
                    <p
                      className={`mt-6 text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${
                        isSubjectComplete ? "text-green-400" : "text-blue-400 group-hover:text-blue-300"
                      }`}
                    >
                      {isSubjectComplete ? "Open Subject · Completed ✓" : "Open Subject →"}
                    </p>
                  </Link>
                );
              })}

              {serializedPendingBaskets.map((basket) => (
                <ElectiveSelectCard
                  key={basket.id}
                  basketId={basket.id}
                  basketName={basket.name}
                  options={basket.options}
                  recommendation={basket.recommendation}
                />
              ))}
            </div>
          )}

          {/* No Subjects */}
          {semester.subjects.length === 0 && serializedPendingBaskets.length === 0 && (
            <div className="mt-10 rounded-2xl border border-dashed border-white/10 p-12 text-center bg-white/[0.01]">
              <p className="text-slate-400 font-semibold">
                No subjects have been added to this semester yet.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}