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
  // Get semester number from URL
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

  // Get semester with subjects, units and topics
  const semester = await prisma.semester.findUnique({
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

  // If semester does not exist
  if (!semester) {
    notFound();
  }

  // Get all topic IDs in this semester
  const semesterTopicIds = semester.subjects.flatMap(
    (subject) =>
      subject.units.flatMap((unit) =>
        unit.topics.map((topic) => topic.id)
      )
  );

  // Get completed topics for current user
  const completedProgress =
    semesterTopicIds.length > 0
      ? await prisma.topicProgress.findMany({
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
      : [];

  // Create completed topic ID set
  const completedTopicIds = new Set(
    completedProgress.map((progress) => progress.topicId)
  );

  // Calculate semester progress
  const totalSemesterTopics = semesterTopicIds.length;

  const completedSemesterTopics =
    completedTopicIds.size;

  const semesterProgress =
    totalSemesterTopics > 0
      ? Math.round(
          (completedSemesterTopics /
            totalSemesterTopics) *
            100
        )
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
              Select a subject to start learning and track your
              progress.
            </p>
          </div>

          {/* Semester Progress */}
          <section className="mt-10 rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-600/10 via-white/5 to-transparent p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-400">
                  Semester Progress
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  Your Learning Progress
                </h2>

                <p className="mt-3 text-sm text-slate-400">
                  {completedSemesterTopics} of{" "}
                  {totalSemesterTopics} topics completed
                </p>
              </div>

              <div className="shrink-0">
                <p className="text-5xl font-bold text-blue-400">
                  {semesterProgress}%
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-7 h-3 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-blue-500 transition-all duration-500"
                style={{
                  width: `${semesterProgress}%`,
                }}
              />
            </div>

            {semesterProgress === 100 &&
              totalSemesterTopics > 0 && (
                <p className="mt-4 text-sm font-semibold text-green-400">
                  🎉 Excellent! You have completed all available
                  topics in this semester.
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
              {semester.subjects.map((subject) => {
                // Get all topic IDs for this subject
                const subjectTopicIds =
                  subject.units.flatMap((unit) =>
                    unit.topics.map(
                      (topic) => topic.id
                    )
                  );

                // Calculate subject completed topics
                const completedSubjectTopics =
                  subjectTopicIds.filter((topicId) =>
                    completedTopicIds.has(topicId)
                  ).length;

                const totalSubjectTopics =
                  subjectTopicIds.length;

                // Calculate subject progress
                const subjectProgress =
                  totalSubjectTopics > 0
                    ? Math.round(
                        (completedSubjectTopics /
                          totalSubjectTopics) *
                          100
                      )
                    : 0;

                return (
                  <Link
                    key={subject.id}
                    href={`/subject/${encodeURIComponent(
                      subject.code
                    )}`}
                    className="group flex flex-col rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:-translate-y-1 hover:border-blue-500/50 hover:bg-white/10"
                  >
                    {/* Subject Header */}
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-sm font-semibold text-blue-400">
                        {subject.code}
                      </p>

                      <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
                        {subjectProgress}%
                      </span>
                    </div>

                    {/* Subject Name */}
                    <h2 className="mt-3 text-xl font-bold transition group-hover:text-blue-400">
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
                          Topic Progress
                        </p>

                        <p className="text-xs font-semibold text-slate-400">
                          {completedSubjectTopics} /{" "}
                          {totalSubjectTopics}
                        </p>
                      </div>

                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-blue-500 transition-all duration-500"
                          style={{
                            width: `${subjectProgress}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Open Subject */}
                    <p className="mt-auto pt-6 text-sm font-medium text-blue-400">
                      Open Subject →
                    </p>
                  </Link>
                );
              })}
            </div>
          )}

          {/* No Subjects */}
          {semester.subjects.length === 0 && (
            <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
              <p className="text-slate-400">
                No subjects have been added to this semester
                yet.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}