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
            <h1 className="mt-2 text-4xl font-black text-white">Notes</h1>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Access study notes and learning resources for {unit.title}.
            </p>
          </div>

          {/* Notes Progress Overview */}
          <section className="mt-8 rounded-2xl border border-white/10 bg-[#0B1220]/60 p-6 sm:p-8 shadow-xl">
            <div className="grid gap-6 sm:grid-cols-3">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500">Total Notes</p>
                <p className="mt-2 text-4xl font-black text-white">{totalNotes}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500">Completed Notes</p>
                <p className="mt-2 text-4xl font-black text-emerald-400">{completedNotes}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500">Your Progress</p>
                <p className="mt-2 text-4xl font-black text-blue-400">{progressPercentage}%</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-7">
              <div className="mb-2 flex items-center justify-between gap-4">
                <p className="text-[10px] uppercase font-bold text-slate-500">Notes Progress</p>
                <p className="text-xs font-bold text-blue-400">{completedNotes} / {totalNotes}</p>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-950 border border-white/5">
                <div
                  className="h-full rounded-full bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.3)] transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              {progressPercentage === 100 && totalNotes > 0 && (
                <p className="mt-4 text-xs font-bold text-green-400">
                  🎉 Great job! You have completed all notes in this unit.
                </p>
              )}
            </div>
          </section>

          {/* Notes List */}
          {unit.notes.length > 0 && (
            <div className="mt-8 space-y-4">
              {unit.notes.map((note, index) => {
                const isCompleted = completedNoteIds.has(note.id);

                return (
                  <article
                    key={note.id}
                    className={`rounded-2xl border p-6 transition duration-200 sm:p-8 shadow-xl ${
                      isCompleted
                        ? "border-green-500/25 bg-green-500/[0.03]"
                        : "border-white/10 bg-[#0B1220]/50"
                    }`}
                  >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                      {/* Note Number */}
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-black text-sm transition ${
                        isCompleted
                          ? "bg-green-500/10 text-green-400 border border-green-500/20"
                          : "bg-blue-600 text-white shadow-[0_0_12px_rgba(59,130,246,0.3)]"
                      }`}>
                        {isCompleted ? "✓" : index + 1}
                      </div>

                      {/* Note Information */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className={`text-[10px] font-bold uppercase tracking-wider ${
                              isCompleted ? "text-green-400" : "text-blue-400"
                            }`}>
                              Note {note.order}
                            </p>
                            <h2 className="mt-2 text-xl font-bold text-white">{note.title}</h2>
                          </div>

                          {isCompleted && (
                            <span className="w-fit shrink-0 rounded-full border border-green-500/25 bg-green-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-green-400">
                              Completed
                            </span>
                          )}
                        </div>

                        {/* Description */}
                        {note.description && (
                          <p className="mt-3 text-xs leading-relaxed text-slate-400">
                            {note.description}
                          </p>
                        )}

                        {/* Note Content */}
                        {note.content && (
                          <div className="mt-6 whitespace-pre-wrap rounded-xl border border-white/5 bg-slate-950/50 p-5 text-sm leading-relaxed text-slate-300">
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
                              className="inline-flex items-center justify-center rounded-xl border border-blue-500/30 bg-blue-600/10 px-5 py-3 text-xs font-bold text-blue-400 transition hover:bg-blue-600/20 hover:border-blue-400/50 cursor-pointer"
                            >
                              Open Study Resource ↗
                            </a>
                          </div>
                        )}

                        {/* No Content */}
                        {!note.content && !note.fileUrl && (
                          <p className="mt-5 text-xs text-slate-500 font-medium">
                            Detailed content or study resource has not been added for this note yet.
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
            <div className="mt-8 rounded-2xl border border-dashed border-white/10 p-12 text-center bg-white/[0.01]">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-white/5 text-2xl border border-white/10">
                📝
              </div>
              <h2 className="mt-5 text-base font-bold text-white">No Notes Available</h2>
              <p className="mt-2 text-xs text-slate-500">Notes have not been added to this unit yet.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}