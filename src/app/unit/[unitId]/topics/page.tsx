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
    <div className="min-h-screen text-white">
      <StudentNavbar role={session?.role} />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl">
          {/* Back Button */}
          <Link
            href={`/unit/${unit.id}`}
            className="text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300 flex items-center gap-1.5"
          >
            ← Back to Unit {unit.number}
          </Link>

          {/* Header */}
          <div className="mt-8 border-b border-white/5 pb-5">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
              {unit.subject.code} · Unit {unit.number}
            </p>
            <h1 className="mt-2 text-4xl font-black text-white">Topics</h1>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Study the concepts and learning content for {unit.title}.
            </p>
          </div>

          {/* Progress Overview */}
          <section className="mt-8 rounded-2xl border border-white/10 bg-[#0B1220]/60 p-6 sm:p-8 shadow-xl">
            <div className="grid gap-6 sm:grid-cols-3">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500">Total Topics</p>
                <p className="mt-2 text-4xl font-black text-white">{totalTopics}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500">Completed Topics</p>
                <p className="mt-2 text-4xl font-black text-emerald-400">{completedTopics}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500">Your Progress</p>
                <p className="mt-2 text-4xl font-black text-blue-400">{progressPercentage}%</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-7">
              <div className="mb-2 flex items-center justify-between gap-4">
                <p className="text-[10px] uppercase font-bold text-slate-500">Unit Progress</p>
                <p className="text-xs font-bold text-blue-400">{completedTopics} / {totalTopics}</p>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-950 border border-white/5">
                <div
                  className="h-full rounded-full bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.3)] transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              {progressPercentage === 100 && totalTopics > 0 && (
                <p className="mt-4 text-xs font-bold text-green-400">
                  🎉 Great job! You have completed all topics in this unit.
                </p>
              )}
            </div>
          </section>

          {/* Topics List */}
          {unit.topics.length > 0 && (
            <div className="mt-8 space-y-4">
              {unit.topics.map((topic, index) => {
                const isCompleted = completedTopicIds.has(topic.id);

                return (
                  <article
                    key={topic.id}
                    className={`rounded-2xl border p-6 transition duration-200 sm:p-8 shadow-xl ${
                      isCompleted
                        ? "border-green-500/25 bg-green-500/[0.03]"
                        : "border-white/10 bg-[#0B1220]/50"
                    }`}
                  >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                      {/* Topic Number */}
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-black text-sm transition ${
                        isCompleted
                          ? "bg-green-500/10 text-green-400 border border-green-500/20"
                          : "bg-blue-600 text-white shadow-[0_0_12px_rgba(59,130,246,0.3)]"
                      }`}>
                        {isCompleted ? "✓" : index + 1}
                      </div>

                      {/* Topic Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className={`text-[10px] font-bold uppercase tracking-wider ${
                              isCompleted ? "text-green-400" : "text-blue-400"
                            }`}>
                              Topic {topic.order}
                            </p>
                            <h2 className="mt-2 text-xl font-bold text-white">{topic.title}</h2>
                          </div>

                          {isCompleted && (
                            <span className="w-fit shrink-0 rounded-full border border-green-500/25 bg-green-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-green-400">
                              Completed
                            </span>
                          )}
                        </div>

                        {topic.content ? (
                          <div className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                            {topic.content}
                          </div>
                        ) : (
                          <p className="mt-5 text-xs text-slate-500 font-medium">
                            Detailed content has not been added for this topic yet.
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
            <div className="mt-8 rounded-2xl border border-dashed border-white/10 p-12 text-center bg-white/[0.01]">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-white/5 text-2xl border border-white/10">
                📚
              </div>
              <h2 className="mt-5 text-base font-bold text-white">No Topics Available</h2>
              <p className="mt-2 text-xs text-slate-500">Topics have not been added to this unit yet.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
