import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

import TopicProgressButton from "./TopicProgressButton";

type TopicsPageProps = {
  params: Promise<{
    unitId: string;
  }>;
};

export default async function TopicsPage({
  params,
}: TopicsPageProps) {
  const { unitId } = await params;

  // Get logged-in user session
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);

  if (!session) {
    redirect("/login");
  }

  // Get unit with topics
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
        orderBy: [
          {
            order: "asc",
          },
          {
            createdAt: "asc",
          },
        ],
      },
    },
  });

  if (!unit) {
    notFound();
  }

  // Get topic IDs
  const topicIds = unit.topics.map((topic) => topic.id);

  // Get completed topics for current user
  const completedProgress =
    topicIds.length > 0
      ? await prisma.topicProgress.findMany({
          where: {
            userId: session.userId,
            topicId: {
              in: topicIds,
            },
            completed: true,
          },
          select: {
            topicId: true,
          },
        })
      : [];

  // Store completed topic IDs
  const completedTopicIds = new Set(
    completedProgress.map((progress) => progress.topicId)
  );

  // Calculate progress
  const totalTopics = unit.topics.length;
  const completedTopics = completedTopicIds.size;

  const progressPercentage =
    totalTopics > 0
      ? Math.round(
          (completedTopics / totalTopics) * 100
        )
      : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <StudentNavbar role={session?.role} />

      <main className="px-6 py-12">
        <div className="mx-auto max-w-5xl">
          {/* Back Button */}
          <Link
            href={`/unit/${unit.id}`}
            className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
          >
            ← Back to Unit {unit.number}
          </Link>

          {/* Header */}
          <div className="mt-10">
            <p className="text-sm font-semibold text-blue-400">
              {unit.subject.code} · Unit {unit.number}
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Topics
            </h1>

            <p className="mt-3 text-slate-400">
              Study the concepts and learning content for{" "}
              {unit.title}.
            </p>
          </div>

          {/* Progress Overview */}
          <section className="mt-10 rounded-2xl border border-white/10 p-6 sm:p-8 glass-panel">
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

              {/* Progress */}
              <div>
                <p className="text-sm text-slate-400">
                  Your Progress
                </p>

                <p className="mt-2 text-4xl font-bold text-blue-400">
                  {progressPercentage}%
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-7">
              <div className="mb-2 flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-slate-300">
                  Unit Progress
                </p>

                <p className="text-sm font-semibold text-blue-400">
                  {completedTopics} / {totalTopics}
                </p>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-blue-500 transition-all duration-500"
                  style={{
                    width: `${progressPercentage}%`,
                  }}
                />
              </div>

              {progressPercentage === 100 &&
                totalTopics > 0 && (
                  <p className="mt-4 text-sm font-semibold text-green-400">
                    🎉 Great job! You have completed all topics
                    in this unit.
                  </p>
                )}
            </div>
          </section>

          {/* Topics List */}
          {unit.topics.length > 0 && (
            <div className="mt-8 space-y-5">
              {unit.topics.map((topic, index) => {
                const isCompleted =
                  completedTopicIds.has(topic.id);

                return (
                  <article
                    key={topic.id}
                    className={`rounded-2xl border p-6 transition sm:p-8 ${
                      isCompleted
                        ? "border-green-500/20 bg-green-500/[0.04] glass-panel"
                        : "border-white/10 glass-panel hover:border-blue-500/35"
                    }`}
                  >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                      {/* Topic Number */}
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-bold ${
                          isCompleted
                            ? "bg-green-500/20 text-green-400"
                            : "bg-blue-600 text-white"
                        }`}
                      >
                        {isCompleted ? "✓" : index + 1}
                      </div>

                      {/* Topic Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p
                              className={`text-sm font-semibold ${
                                isCompleted
                                  ? "text-green-400"
                                  : "text-blue-400"
                              }`}
                            >
                              Topic {topic.order}
                            </p>

                            <h2 className="mt-2 text-2xl font-bold">
                              {topic.title}
                            </h2>
                          </div>

                          {isCompleted && (
                            <span className="w-fit shrink-0 rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-400">
                              Completed
                            </span>
                          )}
                        </div>

                        {topic.content ? (
                          <div className="mt-5 whitespace-pre-wrap text-base leading-8 text-slate-300">
                            {topic.content}
                          </div>
                        ) : (
                          <p className="mt-5 text-sm text-slate-500">
                            Detailed content has not been added
                            for this topic yet.
                          </p>
                        )}

                        <TopicProgressButton
                          topicId={topic.id}
                          initialCompleted={isCompleted}
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* No Topics */}
          {unit.topics.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600/10 text-2xl">
                📚
              </div>

              <h2 className="mt-5 text-xl font-bold">
                No Topics Available
              </h2>

              <p className="mt-3 text-slate-400">
                Topics have not been added to this unit yet.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}