import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import StudentNavbar from "@/components/StudentNavbar";
import { Award, Compass, FileText, CheckCircle, ArrowRight, Play } from "lucide-react";

export default async function PracticeHubIndexPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);
  if (!session) {
    redirect("/login");
  }

  // Fetch subjects with units count to display link selectors
  const subjects = await prisma.subject.findMany({
    orderBy: { code: "asc" },
    include: {
      units: {
        select: {
          id: true,
          title: true,
          _count: {
            select: { mcqs: true, pyqs: true }
          }
        }
      }
    }
  });

  return (
    <div className="min-h-screen text-theme-fg">
      <StudentNavbar />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="border-b border-theme-border pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-theme-accent">Self-Evaluation Center</p>
              <h1 className="mt-2 text-4xl font-black">Practice Hub</h1>
              <p className="mt-2 text-xs text-theme-muted leading-relaxed">
                Attempt MCQ tests, solve previous year papers (PYQs), and simulate MST/EST exam conditions with timed mock tests.
              </p>
            </div>

            <Link
              href="/practice/mock-tests"
              className="rounded-xl bg-theme-accent px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#070b0a] hover:bg-emerald-400 transition shadow-md flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
            >
              ⏱️ Timed Mock Test Center
            </Link>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            {/* Left panels: subject-wise selector */}
            <div className="lg:col-span-2 space-y-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Compass className="h-5 w-5 text-theme-accent" />
                Select Subject for MCQ & PYQ Practice
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                {subjects.map((sub) => {
                  const mcqCount = sub.units.reduce((sum, u) => sum + u._count.mcqs, 0);
                  const pyqCount = sub.units.reduce((sum, u) => sum + u._count.pyqs, 0);

                  return (
                    <div key={sub.id} className="theme-card p-6 space-y-4">
                      <div>
                        <span className="text-[10px] font-bold text-theme-accent uppercase tracking-wider">[{sub.code}]</span>
                        <h3 className="text-sm font-bold text-theme-fg mt-1 line-clamp-1">{sub.name}</h3>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-theme-muted bg-theme-surface border border-theme-border p-2.5 rounded-xl text-center">
                        <div>
                          <p className="font-semibold text-theme-fg">{mcqCount}</p>
                          <p className="mt-0.5">Available MCQs</p>
                        </div>
                        <div className="border-l border-theme-border">
                          <p className="font-semibold text-theme-fg">{pyqCount}</p>
                          <p className="mt-0.5">Available PYQs</p>
                        </div>
                      </div>

                      <div className="space-y-2 pt-2">
                        {sub.units.map((unit) => (
                          <div key={unit.id} className="flex justify-between items-center text-[10px] border-b border-theme-border-subtle pb-2 last:border-0 last:pb-0">
                            <span className="truncate max-w-[150px] text-theme-muted">{unit.title}</span>
                            <div className="flex gap-2.5 shrink-0">
                              <Link
                                href={`/unit/${unit.id}/mcqs`}
                                className="text-theme-accent hover:underline font-bold"
                              >
                                MCQs
                              </Link>
                              <Link
                                href={`/unit/${unit.id}/pyqs`}
                                className="text-theme-accent hover:underline font-bold"
                              >
                                PYQs
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right sidebar */}
            <div className="space-y-6">
              <div className="theme-card p-6 space-y-4">
                <h3 className="text-sm font-black uppercase tracking-wider text-theme-accent">Preparation Strategies</h3>
                <div className="space-y-3 text-xs leading-relaxed">
                  <div>
                    <p className="font-bold text-theme-fg">MST Simulation Prep</p>
                    <p className="text-theme-muted">Select 10 questions in Mock Test with a 10-minute timer to simulate standard mid-term formats.</p>
                  </div>
                  <div className="border-t border-theme-border-subtle pt-3">
                    <p className="font-bold text-theme-fg">Active Recall Logic</p>
                    <p className="text-theme-muted">Attempt MCQs immediately after reading the unit note guides to consolidate mental storage pathways.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
