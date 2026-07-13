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
  // Get subject code from URL
  const { code } = await params;
  const subjectCode = decodeURIComponent(code);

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

  // Get subject with semester, units and topics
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

  // Subject not found
  if (!subject) {
    notFound();
  }

  // Get all topic IDs from all units of this subject
  const allTopicIds = subject.units.flatMap((unit) =>
    unit.topics.map((topic) => topic.id)
  );

  // Get completed topics for current user
  const completedProgress =
    allTopicIds.length > 0
      ? await prisma.topicProgress.findMany({
          where: {
            userId: session.userId,
            topicId: {
              in: allTopicIds,
            },
            completed: true,
          },
          select: {
            topicId: true,
          },
        })
      : [];

  // Set of completed topic IDs
  const completedTopicIds = new Set(
    completedProgress.map((progress) => progress.topicId)
  );

  // Calculate overall subject progress
  const totalTopics = allTopicIds.length;
  const completedTopics = completedTopicIds.size;

  const subjectProgress =
    totalTopics > 0
      ? Math.round((completedTopics / totalTopics) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Student Navigation */}
      <StudentNavbar />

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

          {/* Subject Header */}
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-8">
            <p className="text-sm font-semibold text-blue-400">
              {subject.code}
            </p>

            <h1 className="mt-3 text-4xl font-bold">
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

          {/* Subject Progress Overview */}
          <section className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
            <div className="grid gap-6 sm:grid-cols-3">
              {/* Total Topics */}
              <div>
                <p className="text-sm text-slate-400">
                  Total Topics
                </p>

                <p className="mt-2 text-4xl font-bold">
                  {totalTopics}
                </p>
              </div>

              {/* Completed Topics */}
              <div>
                <p className="text-sm text-slate-400">
                  Completed Topics
                </p>

                <p className="mt-2 text-4xl font-bold text-green-400">
                  {completedTopics}
                </p>
              </div>

              {/* Subject Progress */}
              <div>
                <p className="text-sm text-slate-400">
                  Subject Progress
                </p>

                <p className="mt-2 text-4xl font-bold text-blue-400">
                  {subjectProgress}%
                </p>
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="mt-7">
              <div className="mb-2 flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-slate-300">
                  Overall Progress
                </p>

                <p className="text-sm font-semibold text-blue-400">
                  {completedTopics} / {totalTopics}
                </p>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-blue-500 transition-all duration-500"
                  style={{
                    width: `${subjectProgress}%`,
                  }}
                />
              </div>

              {subjectProgress === 100 && totalTopics > 0 && (
                <p className="mt-4 text-sm font-semibold text-green-400">
                  🎉 Great job! You have completed all topics in
                  this subject.
                </p>
              )}
            </div>
          </section>

          {/* Units Section */}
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
                  Select a unit to access topics, notes, MCQs and
                  previous year questions.
                </p>
              </div>

              {/* Unit Count */}
              <div className="rounded-xl border border-white/10 bg-white/5 px-5 py-3">
                <p className="text-sm text-slate-400">
                  Total Units
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {subject.units.length}
                </p>
              </div>
            </div>

            {/* Unit Cards */}
            {subject.units.length > 0 && (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {subject.units.map((unit) => {
                  // Total resources in this unit
                  const totalResources =
                    unit._count.topics +
                    unit._count.notes +
                    unit._count.mcqs +
                    unit._count.pyqs;

                  // Unit topic IDs
                  const unitTopicIds = unit.topics.map(
                    (topic) => topic.id
                  );

                  // Completed topics in this unit
                  const unitCompletedTopics =
                    unitTopicIds.filter((topicId) =>
                      completedTopicIds.has(topicId)
                    ).length;

                  // Unit progress percentage
                  const unitProgress =
                    unitTopicIds.length > 0
                      ? Math.round(
                          (unitCompletedTopics /
                            unitTopicIds.length) *
                            100
                        )
                      : 0;

                  return (
                    <Link
                      key={unit.id}
                      href={`/unit/${unit.id}`}
                      className="group flex flex-col rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-blue-500/50 hover:bg-white/10"
                    >
                      {/* Unit Number and Resources */}
                      <div className="flex items-start justify-between gap-4">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl font-bold ${
                            unitProgress === 100 &&
                            unitTopicIds.length > 0
                              ? "bg-green-500/20 text-green-400"
                              : "bg-blue-600/20 text-blue-400"
                          }`}
                        >
                          {unitProgress === 100 &&
                          unitTopicIds.length > 0
                            ? "✓"
                            : unit.number}
                        </div>

                        <span className="rounded-full border border-white/10 bg-slate-950/50 px-3 py-1 text-xs font-medium text-slate-400">
                          {totalResources}{" "}
                          {totalResources === 1
                            ? "Resource"
                            : "Resources"}
                        </span>
                      </div>

                      {/* Unit Information */}
                      <div className="mt-5">
                        <p
                          className={`text-sm font-semibold ${
                            unitProgress === 100 &&
                            unitTopicIds.length > 0
                              ? "text-green-400"
                              : "text-blue-400"
                          }`}
                        >
                          Unit {unit.number}
                        </p>

                        <h3 className="mt-2 text-xl font-bold transition group-hover:text-blue-400">
                          {unit.title}
                        </h3>

                        {unit.description && (
                          <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">
                            {unit.description}
                          </p>
                        )}
                      </div>

                      {/* Unit Progress */}
                      <div className="mt-6 rounded-xl border border-white/10 bg-slate-950/40 p-4">
                        <div className="flex items-center justify-between gap-4">
                          <p className="text-xs font-medium text-slate-400">
                            Unit Progress
                          </p>

                          <p
                            className={`text-sm font-bold ${
                              unitProgress === 100 &&
                              unitTopicIds.length > 0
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
                              unitProgress === 100 &&
                              unitTopicIds.length > 0
                                ? "bg-green-500"
                                : "bg-blue-500"
                            }`}
                            style={{
                              width: `${unitProgress}%`,
                            }}
                          />
                        </div>

                        <p className="mt-3 text-xs text-slate-500">
                          {unitCompletedTopics} of{" "}
                          {unitTopicIds.length} topics completed
                        </p>
                      </div>

                      {/* Content Counts */}
                      <div className="mt-6 grid grid-cols-2 gap-2">
                        <div className="rounded-lg bg-slate-950/50 p-3">
                          <p className="text-xs text-slate-500">
                            Topics
                          </p>

                          <p className="mt-1 font-bold">
                            {unit._count.topics}
                          </p>
                        </div>

                        <div className="rounded-lg bg-slate-950/50 p-3">
                          <p className="text-xs text-slate-500">
                            Notes
                          </p>

                          <p className="mt-1 font-bold">
                            {unit._count.notes}
                          </p>
                        </div>

                        <div className="rounded-lg bg-slate-950/50 p-3">
                          <p className="text-xs text-slate-500">
                            MCQs
                          </p>

                          <p className="mt-1 font-bold">
                            {unit._count.mcqs}
                          </p>
                        </div>

                        <div className="rounded-lg bg-slate-950/50 p-3">
                          <p className="text-xs text-slate-500">
                            PYQs
                          </p>

                          <p className="mt-1 font-bold">
                            {unit._count.pyqs}
                          </p>
                        </div>
                      </div>

                      {/* Open Unit */}
                      <p className="mt-auto pt-6 text-sm font-semibold text-blue-400">
                        Open Unit →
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