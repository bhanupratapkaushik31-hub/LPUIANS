import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import StudentNavbar from "@/components/StudentNavbar";
import ProjectsDirectoryClient from "./ProjectsDirectoryClient";

export default async function ProjectsPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);
  if (!session) {
    redirect("/login");
  }

  const [projects, progress] = await Promise.all([
    prisma.projectIdea.findMany({
      where: { published: true },
      orderBy: { title: "asc" }
    }),
    prisma.projectProgress.findMany({
      where: { userId: session.userId }
    })
  ]);

  const userProgressMap = new Map(progress.map((p) => [p.projectId, p.status]));

  return (
    <div className="min-h-screen text-theme-fg">
      <StudentNavbar />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="border-b border-theme-border pb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-theme-accent">Practical Engineering Projects</p>
            <h1 className="mt-2 text-4xl font-black">Project Ideas Hub</h1>
            <p className="mt-2 text-xs text-theme-muted leading-relaxed">
              Accelerate your engineering portfolio with curated, self-guided coding projects. Find goals, features, and steps to build.
            </p>
          </div>

          <ProjectsDirectoryClient initialProjects={projects} initialProgressMap={Object.fromEntries(userProgressMap)} />
        </div>
      </main>
    </div>
  );
}
