import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import StudentNavbar from "@/components/StudentNavbar";
import { Calendar, Briefcase, Award, ExternalLink, Bookmark, Clock, Users } from "lucide-react";

export default async function OpportunitiesPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);
  if (!session) {
    redirect("/login");
  }

  const opportunities = await prisma.opportunity.findMany({
    where: { published: true },
    orderBy: { deadline: "asc" }
  });

  const now = new Date();

  return (
    <div className="min-h-screen text-theme-fg">
      <StudentNavbar />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="border-b border-theme-border pb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-theme-accent">Academic & Career Events</p>
            <h1 className="mt-2 text-4xl font-black">Opportunity Hub</h1>
            <p className="mt-2 text-xs text-theme-muted leading-relaxed">
              Explore upcoming hackathons, internships, open source fellowships, and scholarship applications curated for engineering students.
            </p>
          </div>

          {/* Grid list */}
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {opportunities.map((opp) => {
              const deadlineDate = new Date(opp.deadline);
              const isClosed = deadlineDate < now;
              const diffTime = deadlineDate.getTime() - now.getTime();
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              const isClosingSoon = !isClosed && diffDays <= 7;

              let statusLabel = "Open";
              let statusClass = "bg-green-500/10 border-green-500/20 text-green-400";
              if (isClosed) {
                statusLabel = "Closed";
                statusClass = "bg-red-500/10 border-red-500/20 text-red-400";
              } else if (isClosingSoon) {
                statusLabel = "Closing Soon";
                statusClass = "bg-orange-500/10 border-orange-500/20 text-orange-400";
              }

              return (
                <div key={opp.id} className="theme-card p-6 flex flex-col justify-between group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-theme-accent/3 rounded-full blur-2xl pointer-events-none" />

                  <div className="relative z-10 space-y-4">
                    <div className="flex justify-between items-center gap-4">
                      <span className="rounded-full bg-theme-surface border border-theme-border px-3 py-1 text-[9px] font-bold text-theme-muted uppercase tracking-wider">
                        {opp.category.replace("_", " ")}
                      </span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${statusClass}`}>
                        {statusLabel}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-theme-fg">{opp.title}</h3>
                      <p className="text-[11px] font-bold text-theme-accent mt-0.5">{opp.organization}</p>
                    </div>

                    <p className="text-xs text-theme-muted leading-relaxed line-clamp-3">
                      {opp.description}
                    </p>

                    <div className="rounded-xl bg-theme-surface border border-theme-border p-3.5 space-y-2 text-[10px] text-theme-muted">
                      <div className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-theme-accent" />
                        <span>Eligibility: <span className="font-semibold text-theme-fg">{opp.eligibility}</span></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-theme-accent" />
                        <span>Deadline: <span className="font-semibold text-theme-fg">{deadlineDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span></span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-theme-border-subtle flex justify-between items-center relative z-10">
                    <span className="text-[9px] text-theme-muted font-bold">
                      {isClosed ? "Applications closed" : `Ends in ${diffDays} days`}
                    </span>
                    <a
                      href={opp.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 rounded-xl border border-theme-border bg-theme-surface px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-theme-fg hover:bg-theme-surface-elevated transition cursor-pointer"
                    >
                      Apply Now
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
