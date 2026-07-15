import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import StudentNavbar from "@/components/StudentNavbar";
import { Sparkles } from "lucide-react";
import RoadmapsClient from "./RoadmapsClient";

export default async function RoadmapsDashboard() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);
  if (!session) {
    redirect("/login");
  }

  // Safe checks for roadmap models in database
  const roadmaps = prisma.roadmap 
    ? await prisma.roadmap.findMany({
        where: { published: true },
        include: {
          stages: {
            include: {
              items: { select: { id: true } }
            }
          }
        },
        orderBy: { title: "asc" }
      })
    : [];

  const userProgress = prisma.userRoadmapProgress
    ? await prisma.userRoadmapProgress.findMany({
        where: { userId: session.userId, completed: true },
        select: { itemId: true }
      })
    : [];

  const completedItemIds = new Set(userProgress.map((p) => p.itemId));

  // Compute progress for each roadmap
  const roadmapsWithProgress = roadmaps.map((roadmap) => {
    const allItems = roadmap.stages.flatMap((stage) => stage.items);
    const totalCount = allItems.length;
    const completedCount = allItems.filter((item) => completedItemIds.has(item.id)).length;
    const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return {
      id: roadmap.id,
      slug: roadmap.slug,
      title: roadmap.title,
      description: roadmap.description,
      category: roadmap.category,
      difficulty: roadmap.difficulty,
      duration: roadmap.duration,
      totalCount,
      progressPercent
    };
  });

  return (
    <div className="min-h-screen text-theme-fg bg-slate-950">
      <StudentNavbar />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl space-y-8">
          {/* Header */}
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between border-b border-theme-border pb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-theme-accent">Guided Curriculum Paths</p>
              <h1 className="mt-2 text-4xl font-black">Engineering Roadmaps</h1>
              <p className="mt-2 text-xs text-theme-muted leading-relaxed">
                Step-by-step pathways guiding you through semesters, skill acquisitions, coding libraries, and placement preparations.
              </p>
            </div>
            
            <Link
              href="/roadmaps/ai"
              className="rounded-xl bg-theme-accent px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#070b0a] hover:bg-emerald-400 transition shadow-md whitespace-nowrap flex items-center gap-1.5 shrink-0"
            >
              <Sparkles className="h-4 w-4 animate-pulse" /> AI Personalized Roadmap Generator
            </Link>
          </div>

          {/* Interactive filter and search list */}
          <RoadmapsClient roadmaps={roadmapsWithProgress} />
        </div>
      </main>
    </div>
  );
}
