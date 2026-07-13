import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import DeleteTopicButton from "@/components/DeleteTopicButton";

type TopicsPageProps = {
  params: Promise<{
    subjectId: string;
    unitId: string;
  }>;
};

export default async function TopicsPage({
  params,
}: TopicsPageProps) {
  // Check session
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);

  if (!session) {
    redirect("/login");
  }

  // Check admin role
  const currentUser = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      role: true,
    },
  });

  if (!currentUser) {
    redirect("/login");
  }

  if (currentUser.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Get URL parameters
  const { subjectId, unitId } = await params;

  // Get unit and verify that it belongs to this subject
  const unit = await prisma.unit.findFirst({
    where: {
      id: unitId,
      subjectId,
    },
    include: {
      subject: true,
      topics: {
        orderBy: {
          order: "asc",
        },
      },
    },
  });

  if (!unit) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Back Button */}
        <Link
          href={`/admin/content/${subjectId}/units/${unitId}`}
          className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
        >
          ← Back to Unit Content
        </Link>

        {/* Header */}
        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-400">
              {unit.subject.code} · Unit {unit.number}
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Topics
            </h1>

            <p className="mt-3 text-slate-400">
              Manage topics for {unit.title}.
            </p>
          </div>

          {/* Add Topic Button */}
          <Link
            href={`/admin/content/${subjectId}/units/${unitId}/topics/new`}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            + Add Topic
          </Link>
        </div>

        {/* Topic Count */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6">
          <p className="text-sm text-slate-400">
            Total Topics
          </p>

          <p className="mt-2 text-4xl font-bold">
            {unit.topics.length}
          </p>
        </div>

        {/* Topics List */}
        {unit.topics.length > 0 && (
          <div className="mt-8 space-y-4">
            {unit.topics.map((topic, index) => (
              <div
                key={topic.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-6"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  {/* Topic Number */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 font-bold">
                    {index + 1}
                  </div>

                  {/* Topic Information */}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-blue-400">
                      Topic {index + 1}
                    </p>

                    <h2 className="mt-1 text-xl font-bold">
                      {topic.title}
                    </h2>

                    {topic.content && (
                      <p className="mt-3 line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-slate-400">
                        {topic.content}
                      </p>
                    )}
                  </div>

                  {/* Topic Actions */}
                  <div className="flex shrink-0 flex-col gap-3">
                    {/* Edit Topic Button */}
                    <Link
                      href={`/admin/content/${subjectId}/units/${unitId}/topics/${topic.id}/edit`}
                      className="inline-flex items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-400 transition hover:bg-amber-500/20"
                    >
                      Edit Topic
                    </Link>

                    {/* Delete Topic Button */}
                    <DeleteTopicButton
                      subjectId={subjectId}
                      unitId={unitId}
                      topicId={topic.id}
                      topicTitle={topic.title}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No Topics */}
        {unit.topics.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
            <h2 className="text-xl font-bold">
              No Topics Added
            </h2>

            <p className="mt-3 text-slate-400">
              Add the first topic for Unit {unit.number}.
            </p>

            <Link
              href={`/admin/content/${subjectId}/units/${unitId}/topics/new`}
              className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
            >
              + Add First Topic
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}