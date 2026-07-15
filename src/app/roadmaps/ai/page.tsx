import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import StudentNavbar from "@/components/StudentNavbar";
import AiRoadmapClient from "./AiRoadmapClient";

export default async function AiRoadmapPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);
  if (!session) {
    redirect("/login");
  }

  // Fetch past generated roadmaps and catalog of standard roadmaps for recommendation references
  const [savedRoadmaps, standardRoadmaps] = await Promise.all([
    prisma.userGeneratedRoadmap.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" }
    }),
    prisma.roadmap.findMany({
      where: { published: true },
      select: { slug: true, title: true, category: true, difficulty: true }
    })
  ]);

  const serializedSaved = savedRoadmaps.map((r) => ({
    id: r.id,
    title: r.title,
    careerGoal: r.careerGoal,
    preferences: r.preferences ? JSON.parse(r.preferences) : {},
    roadmapData: r.roadmapData ? JSON.parse(r.roadmapData) : [],
    createdAt: r.createdAt.toISOString()
  }));

  return (
    <div className="min-h-screen text-theme-fg">
      <StudentNavbar />
      
      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="border-b border-theme-border pb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-theme-accent">AI Personal Curriculum Coach</p>
            <h1 className="mt-2 text-4xl font-black">AI Personalized Roadmaps</h1>
            <p className="mt-2 text-xs text-theme-muted leading-relaxed">
              Define your background, stack parameters, and placement timeline. Our recommendation engine will synthesize a custom week-by-week study track.
            </p>
          </div>

          {/* Interactive questionnaire and generation UI */}
          <AiRoadmapClient savedRoadmaps={serializedSaved} standardCatalog={standardRoadmaps} />
        </div>
      </main>
    </div>
  );
}
