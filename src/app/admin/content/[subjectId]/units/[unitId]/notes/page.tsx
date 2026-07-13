import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import DeleteNoteButton from "@/components/DeleteNoteButton";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

type NotesPageProps = {
  params: Promise<{
    subjectId: string;
    unitId: string;
  }>;
};

export default async function NotesPage({
  params,
}: NotesPageProps) {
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

  // Get unit with notes
  const unit = await prisma.unit.findFirst({
    where: {
      id: unitId,
      subjectId,
    },
    include: {
      subject: true,
      notes: {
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
              Notes
            </h1>

            <p className="mt-3 text-slate-400">
              Manage study notes and resources for {unit.title}.
            </p>
          </div>

          {/* Add Note Button */}
          <Link
            href={`/admin/content/${subjectId}/units/${unitId}/notes/new`}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            + Add Note
          </Link>
        </div>

        {/* Note Count */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6">
          <p className="text-sm text-slate-400">
            Total Notes
          </p>

          <p className="mt-2 text-4xl font-bold">
            {unit.notes.length}
          </p>
        </div>

        {/* Notes List */}
        {unit.notes.length > 0 && (
          <div className="mt-8 space-y-4">
            {unit.notes.map((note, index) => (
              <div
                key={note.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-blue-500/30 hover:bg-white/[0.07]"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  {/* Note Number */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 font-bold">
                    {index + 1}
                  </div>

                  {/* Note Information */}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-blue-400">
                      Note {note.order}
                    </p>

                    <h2 className="mt-1 text-xl font-bold">
                      {note.title}
                    </h2>

                    {note.description && (
                      <p className="mt-3 text-sm leading-6 text-slate-400">
                        {note.description}
                      </p>
                    )}

                    {note.content && (
                      <p className="mt-4 line-clamp-4 whitespace-pre-wrap text-sm leading-7 text-slate-300">
                        {note.content}
                      </p>
                    )}

                    {/* Note Actions */}
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      {/* File Link */}
                      {note.fileUrl && (
                        <a
                          href={note.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-400 transition hover:bg-blue-500/20"
                        >
                          Open Study Resource ↗
                        </a>
                      )}

                      {/* Edit Note Button */}
                      <Link
                        href={`/admin/content/${subjectId}/units/${unitId}/notes/${note.id}/edit`}
                        className="inline-flex items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-400 transition hover:bg-amber-500/20"
                      >
                        Edit
                      </Link>

                      {/* Delete Note Button */}
                      <DeleteNoteButton
                        subjectId={subjectId}
                        unitId={unitId}
                        noteId={note.id}
                        noteTitle={note.title}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No Notes */}
        {unit.notes.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
            <h2 className="text-xl font-bold">
              No Notes Added
            </h2>

            <p className="mt-3 text-slate-400">
              Add the first note for Unit {unit.number}.
            </p>

            <Link
              href={`/admin/content/${subjectId}/units/${unitId}/notes/new`}
              className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500"
            >
              + Add First Note
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}