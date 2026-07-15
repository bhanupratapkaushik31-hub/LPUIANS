import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export default async function AdminProgramsPage() {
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
  const user = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      role: true,
    },
  });

  if (!user || user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Get programs and their associated compulsory subjects
  const programs = await prisma.program.findMany({
    include: {
      programSubjects: {
        where: {
          type: "COMPULSORY",
        },
        include: {
          subject: {
            include: {
              semester: true,
            },
          },
        },
      },
    },
    orderBy: {
      code: "asc",
    },
  });

  return (
    <main className="min-h-screen px-6 py-12 text-white">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Back link */}
        <Link
          href="/admin"
          className="text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300 flex items-center gap-1.5"
        >
          ← Back to Admin Dashboard
        </Link>

        {/* Header */}
        <div>
          <h1 className="text-4xl font-black text-white">Academic Programs</h1>
          <p className="text-xs text-slate-400 mt-2">
            View active academic curricula tracks and compulsory subject mappings.
          </p>
        </div>

        {/* Programs List */}
        <div className="grid gap-6">
          {programs.map((program) => (
            <div
              key={program.code}
              className="rounded-3xl border border-white/10 bg-slate-900/40 p-6 sm:p-8 relative overflow-hidden"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-white/5">
                <div>
                  <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-400">
                    Program Track
                  </span>
                  <h2 className="text-2xl font-bold mt-3 text-white">
                    {program.name} ({program.code})
                  </h2>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                    Total Compulsory Mappings
                  </p>
                  <p className="text-2xl font-black text-blue-400 mt-1">
                    {program.programSubjects.length} subjects
                  </p>
                </div>
              </div>

              {/* Compulsory Subjects List */}
              <div className="mt-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
                  Compulsory Curriculum (Semesters 1-4)
                </h3>
                {program.programSubjects.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No compulsory subjects mapped yet.</p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {program.programSubjects.map(({ subject }) => (
                      <div
                        key={subject.id}
                        className="rounded-xl border border-white/5 bg-white/[0.02] p-4 flex items-center justify-between"
                      >
                        <div>
                          <p className="text-xs font-bold text-white">{subject.code}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{subject.name}</p>
                        </div>
                        <span className="rounded-lg bg-white/5 border border-white/10 px-2 py-1 text-[10px] font-bold text-slate-300">
                          Sem {subject.semester.number}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
