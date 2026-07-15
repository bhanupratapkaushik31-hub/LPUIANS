import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export default async function AdminElectiveBasketsPage() {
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

  // Get elective baskets and options
  const baskets = await prisma.electiveBasket.findMany({
    include: {
      semester: true,
      options: {
        include: {
          subject: true,
        },
      },
    },
    orderBy: [
      {
        programCode: "asc",
      },
      {
        semester: {
          number: "asc",
        },
      },
    ],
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
          <h1 className="text-4xl font-black text-white">Elective Baskets</h1>
          <p className="text-xs text-slate-400 mt-2">
            View active elective baskets, curriculum mappings, and select options for student track customization.
          </p>
        </div>

        {/* Baskets List */}
        <div className="grid gap-6">
          {baskets.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/10 p-12 text-center bg-white/[0.01]">
              <p className="text-slate-400 font-semibold">No elective baskets configured yet.</p>
            </div>
          ) : (
            baskets.map((basket) => (
              <div
                key={basket.id}
                className="rounded-3xl border border-white/10 bg-slate-900/40 p-6 sm:p-8 relative overflow-hidden"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-white/5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-400">
                        {basket.programCode}
                      </span>
                      <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                        Semester {basket.semester.number}
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold mt-3 text-white">
                      {basket.name} ({basket.code})
                    </h2>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                      Subject Options
                    </p>
                    <p className="text-2xl font-black text-indigo-400 mt-1">
                      {basket.options.length} options
                    </p>
                  </div>
                </div>

                {/* Options List */}
                <div className="mt-6">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
                    Eligible Subject Options
                  </h3>
                  {basket.options.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">No subject options configured in this basket.</p>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {basket.options.map(({ subject }) => (
                        <div
                          key={subject.id}
                          className="rounded-xl border border-white/5 bg-white/[0.02] p-4"
                        >
                          <p className="text-xs font-bold text-white">{subject.code}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{subject.name}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
