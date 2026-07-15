import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { verifySessionToken } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import StudentNavbar from "@/components/StudentNavbar";
import { ArrowLeft, Clock, ShieldCheck, Map } from "lucide-react";
import RoadmapViewerClient from "./RoadmapViewerClient";

type RoadmapDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function RoadmapDetailPage({ params }: RoadmapDetailPageProps) {
  const { slug } = await params;

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);
  if (!session) {
    redirect("/login");
  }

  const roadmap = await prisma.roadmap.findUnique({
    where: { slug },
    include: {
      stages: {
        orderBy: { order: "asc" },
        include: {
          items: { orderBy: { order: "asc" } }
        }
      }
    }
  });

  if (!roadmap) {
    notFound();
  }

  const [progress, bookmark] = await Promise.all([
    prisma.userRoadmapProgress.findMany({
      where: { userId: session.userId, completed: true },
      select: { itemId: true }
    }),
    prisma.roadmapBookmark.findUnique({
      where: {
        userId_roadmapId: {
          userId: session.userId,
          roadmapId: roadmap.id
        }
      }
    })
  ]);

  const completedItemIds = new Set(progress.map((p) => p.itemId));

  return (
    <div className="min-h-screen text-theme-fg">
      <StudentNavbar />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-4xl">
          {/* Back */}
          <Link
            href="/roadmaps"
            className="text-xs font-bold uppercase tracking-wider text-theme-accent transition hover:underline flex items-center gap-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Roadmaps
          </Link>

          {/* Header */}
          <div className="mt-6 theme-card p-6 md:p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-theme-accent/5 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <span className="rounded-full bg-theme-surface border border-theme-border px-2.5 py-0.5 text-[9px] font-bold text-theme-accent uppercase tracking-wider">
                  {roadmap.category.replace("_", " ")} Roadmap
                </span>
                <h1 className="mt-2 text-3xl font-black text-theme-fg">{roadmap.title}</h1>
                <p className="mt-2 text-xs text-theme-muted max-w-xl leading-relaxed">{roadmap.description}</p>
                {roadmap.prerequisites && (
                  <p className="mt-3 text-[10px] text-theme-muted font-semibold">
                    🔑 Prerequisites: <span className="text-theme-fg">{roadmap.prerequisites}</span>
                  </p>
                )}
              </div>
              <div className="flex flex-row md:flex-col gap-4 text-xs font-bold text-theme-muted shrink-0 bg-theme-surface border border-theme-border p-4 rounded-xl">
                <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-theme-accent" /> {roadmap.duration}</span>
                <span className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-theme-accent" /> {roadmap.difficulty}</span>
              </div>
            </div>
          </div>

          {/* Interactive roadmap checklist client wrapper */}
          <RoadmapViewerClient 
            roadmap={roadmap} 
            initialCompletedIds={Array.from(completedItemIds)} 
            initialBookmarked={!!bookmark} 
          />
        </div>
      </main>
    </div>
  );
}
