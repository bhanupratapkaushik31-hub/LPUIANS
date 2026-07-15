import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Code, Sparkles, Award, Star, Compass, Clock, ShieldCheck } from "lucide-react";
import { getToolBrandLogo } from "@/components/ToolBrandLogos";
import StudentNavbar from "@/components/StudentNavbar";

export default async function ToolsDashboard() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);
  if (!session) {
    redirect("/login");
  }

  const [tools, userProgress] = await Promise.all([
    prisma.toolGuide.findMany({
      where: { published: true },
      orderBy: { name: "asc" }
    }),
    prisma.toolProgress.findMany({
      where: { userId: session.userId }
    })
  ]);

  const progressMap = new Map(userProgress.map((p) => [p.toolId, p.status]));
  const bookmarkMap = new Map(userProgress.map((p) => [p.toolId, p.bookmarked]));

  const devTools = tools.filter((t) => t.category === "DEVELOPER");
  const aiTools = tools.filter((t) => t.category === "AI");
  const otherTools = tools.filter((t) => t.category !== "DEVELOPER" && t.category !== "AI");

  return (
    <div className="min-h-screen text-theme-fg">
      <StudentNavbar />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between border-b border-theme-border pb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-theme-accent">Learn Essential Tools</p>
              <h1 className="mt-2 text-4xl font-black">Tools & Tech Guides</h1>
              <p className="mt-2 text-xs text-theme-muted leading-relaxed">
                Master the standard developer software, AI assistants, and productivity suites used in the engineering industry.
              </p>
            </div>
            
            <Link
              href="/tools/calculators"
              className="rounded-xl bg-theme-accent px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#070b0a] hover:bg-emerald-400 transition shadow-md whitespace-nowrap"
            >
              🧮 Student Toolkit & Calculators
            </Link>
          </div>

          {/* Developer Tools */}
          {devTools.length > 0 && (
            <section className="mt-10">
              <h2 className="text-lg font-bold flex items-center gap-2 mb-5">
                <Code className="h-5 w-5 text-blue-400" />
                Developer & Version Control Tools
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {devTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} status={progressMap.get(tool.id)} bookmarked={bookmarkMap.get(tool.id)} />
                ))}
              </div>
            </section>
          )}

          {/* AI Tools */}
          {aiTools.length > 0 && (
            <section className="mt-12">
              <h2 className="text-lg font-bold flex items-center gap-2 mb-5">
                <Sparkles className="h-5 w-5 text-indigo-400" />
                Artificial Intelligence Engineering Tools
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {aiTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} status={progressMap.get(tool.id)} bookmarked={bookmarkMap.get(tool.id)} />
                ))}
              </div>
            </section>
          )}

          {/* Other/Productivity Tools */}
          {otherTools.length > 0 && (
            <section className="mt-12">
              <h2 className="text-lg font-bold flex items-center gap-2 mb-5">
                <Compass className="h-5 w-5 text-amber-400" />
                Productivity & Career Utilities
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {otherTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} status={progressMap.get(tool.id)} bookmarked={bookmarkMap.get(tool.id)} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

interface ToolCardProps {
  tool: {
    id: string;
    name: string;
    logo: string | null;
    description: string;
    difficulty: string;
    learningTime: string;
  };
  status?: string;
  bookmarked?: boolean;
}

function ToolCard({ tool, status, bookmarked }: ToolCardProps) {
  const isCompleted = status === "COMPLETED";
  const isLearning = status === "LEARNING";

  return (
    <div className="theme-card-interactive p-6 flex flex-col justify-between group">
      <div>
        <div className="flex justify-between items-start gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-theme-surface border border-theme-border text-theme-accent">
            {getToolBrandLogo(tool.name, "h-6 w-6")}
          </div>
          <div className="flex items-center gap-2">
            {bookmarked && <Star className="h-4 w-4 text-amber-400 fill-amber-400" />}
            {isCompleted && (
              <span className="rounded-full bg-green-500/10 border border-green-500/20 px-2 py-0.5 text-[9px] font-bold text-green-400 uppercase tracking-wider">
                Done
              </span>
            )}
            {isLearning && (
              <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 text-[9px] font-bold text-blue-400 uppercase tracking-wider">
                Learning
              </span>
            )}
          </div>
        </div>
        <h3 className="mt-4 text-base font-bold text-theme-fg group-hover:text-theme-accent transition">
          {tool.name}
        </h3>
        <p className="mt-2 text-xs text-theme-muted line-clamp-3">
          {tool.description}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-theme-border-subtle flex items-center justify-between">
        <div className="flex items-center gap-3 text-[10px] text-theme-muted font-semibold">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {tool.learningTime}
          </span>
          <span className="flex items-center gap-1">
            <ShieldCheck className="h-3 w-3" />
            {tool.difficulty}
          </span>
        </div>
        <Link
          href={`/tools/${encodeURIComponent(tool.name.toLowerCase())}`}
          className="text-xs font-bold text-theme-accent hover:underline flex items-center gap-1"
        >
          Study Guide →
        </Link>
      </div>
    </div>
  );
}
