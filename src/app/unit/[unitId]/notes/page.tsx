import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

import NoteProgressButton from "./NoteProgressButton";

type NotesPageProps = {
  params: Promise<{
    unitId: string;
  }>;
};

export default async function NotesPage({
  params,
}: NotesPageProps) {
  // Get unit ID from URL
  const { unitId } = await params;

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

  // Get unit with subject and notes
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
      notes: {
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

  // Unit not found
  if (!unit) {
    notFound();
  }

  // Get all note IDs in this unit
  const noteIds = unit.notes.map((note) => note.id);

  // Get current user's completed notes
  const completedProgress =
    noteIds.length > 0
      ? await prisma.noteProgress.findMany({
          where: {
            userId: session.userId,
            noteId: {
              in: noteIds,
            },
            completed: true,
          },
          select: {
            noteId: true,
          },
        })
      : [];

  // Create completed note ID set
  const completedNoteIds = new Set(
    completedProgress.map((progress) => progress.noteId)
  );

  // Calculate notes progress
  const totalNotes = unit.notes.length;
  const completedNotes = completedNoteIds.size;

  const progressPercentage =
    totalNotes > 0
      ? Math.round((completedNotes / totalNotes) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Student Navigation */}
      <StudentNavbar role={session?.role} />

      {/* Main Content */}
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
              Notes
            </h1>

            <p className="mt-3 text-slate-400">
              Access study notes and learning resources for{" "}
              {unit.title}.
            </p>
          </div>

          {/* Notes Progress Overview */}
          <section className="mt-10 rounded-2xl border border-white/10 p-6 sm:p-8 glass-panel">
            <div className="grid gap-6 sm:grid-cols-3">
              {/* Total Notes */}
              <div>
                <p className="text-sm text-slate-400">
                  Total Notes
                </p>

                <p className="mt-2 text-4xl font-bold">
                  {totalNotes}
                </p>
              </div>

              {/* Completed Notes */}
              <div>
                <p className="text-sm text-slate-400">
                  Completed Notes
                </p>

                <p className="mt-2 text-4xl font-bold text-green-400">
                  {completedNotes}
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
                  Notes Progress
                </p>

                <p className="text-sm font-semibold text-blue-400">
                  {completedNotes} / {totalNotes}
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
                totalNotes > 0 && (
                  <p className="mt-4 text-sm font-semibold text-green-400">
                    🎉 Great job! You have completed all notes
                    in this unit.
                  </p>
                )}
            </div>
          </section>

          {/* Notes List */}
          {unit.notes.length > 0 && (
            <div className="mt-8 space-y-5">
              {unit.notes.map((note, index) => {
                const isCompleted =
                  completedNoteIds.has(note.id);

                return (
                  <article
                    key={note.id}
                    className={`rounded-2xl border p-6 transition sm:p-8 ${
                      isCompleted
                        ? "border-green-500/20 bg-green-500/[0.04] glass-panel"
                        : "border-white/10 glass-panel hover:border-blue-500/30"
                    }`}
                  >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                      {/* Note Number */}
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-bold ${
                          isCompleted
                            ? "bg-green-500/20 text-green-400"
                            : "bg-blue-600 text-white"
                        }`}
                      >
                        {isCompleted ? "✓" : index + 1}
                      </div>

                      {/* Note Information */}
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
                              Note {note.order}
                            </p>

                            <h2 className="mt-2 text-2xl font-bold">
                              {note.title}
                            </h2>
                          </div>

                          {/* Completed Badge */}
                          {isCompleted && (
                            <span className="w-fit shrink-0 rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-400">
                              Completed
                            </span>
                          )}
                        </div>

                        {/* Description */}
                        {note.description && (
                          <p className="mt-3 leading-7 text-slate-400">
                            {note.description}
                          </p>
                        )}

                        {/* Note Content */}
                        {note.content && (
                          <div className="mt-6 whitespace-pre-wrap rounded-xl border border-white/10 p-5 text-base leading-8 text-slate-300 glass-panel">
                            {note.content}
                          </div>
                        )}

                        {/* File / Study Resource */}
                        {note.fileUrl && (
                          <div className="mt-6">
                            <a
                              href={note.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 px-5 py-3 text-sm font-semibold text-blue-400 transition hover:bg-blue-500/20"
                            >
                              Open Study Resource ↗
                            </a>
                          </div>
                        )}

                        {/* No Content */}
                        {!note.content &&
                          !note.fileUrl && (
                            <p className="mt-5 text-sm text-slate-500">
                              Detailed content or study
                              resource has not been added for
                              this note yet.
                            </p>
                          )}

                        {/* Note Progress Button */}
                        <NoteProgressButton
                          noteId={note.id}
                          initialCompleted={isCompleted}
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* No Notes */}
          {unit.notes.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600/10 text-2xl">
                📝
              </div>

              <h2 className="mt-5 text-xl font-bold">
                No Notes Available
              </h2>

              <p className="mt-3 text-slate-400">
                Notes have not been added to this unit yet.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}