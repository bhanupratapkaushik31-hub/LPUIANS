import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import StudentNavbar from "@/components/StudentNavbar";
import { Sparkles, ExternalLink, Code2, Search, Cpu } from "lucide-react";

export default async function AIToolsPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);
  if (!session) {
    redirect("/login");
  }

  const aiTools = await prisma.aITool.findMany({
    where: { published: true },
    orderBy: { name: "asc" }
  });

  return (
    <div className="min-h-screen text-theme-fg">
      <StudentNavbar />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="border-b border-theme-border pb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-theme-accent">Engineering AI Directory</p>
            <h1 className="mt-2 text-4xl font-black">AI Developer Tools</h1>
            <p className="mt-2 text-xs text-theme-muted leading-relaxed">
              Discover and harness artificial intelligence platforms designed to accelerate your writing, debugging, coding velocity, and research workflows.
            </p>
          </div>

          {/* AI tools grid */}
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {aiTools.map((tool) => (
              <div key={tool.id} className="theme-card-interactive p-6 flex flex-col justify-between group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-theme-accent/5 rounded-full blur-2xl pointer-events-none" />
                
                <div className="relative z-10">
                  <div className="flex justify-between items-center gap-4">
                    <span className="rounded-full bg-theme-surface border border-theme-border px-2.5 py-0.5 text-[9px] font-bold text-theme-accent uppercase tracking-wider flex items-center gap-1">
                      <Cpu className="h-3 w-3" />
                      {tool.category} AI
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-theme-muted bg-theme-surface border border-theme-border px-2 py-0.5 rounded">
                      {tool.priceLabel}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-bold text-theme-fg group-hover:text-theme-accent transition flex items-center gap-1.5">
                    {tool.name}
                  </h3>
                  <p className="mt-2 text-xs text-theme-muted line-clamp-3">
                    {tool.description}
                  </p>

                  <div className="mt-4 border-t border-theme-border-subtle pt-3 space-y-2">
                    <p className="text-[10px] text-theme-muted">
                      🎯 **Use cases**: <span className="text-theme-fg font-medium">{tool.useCases}</span>
                    </p>
                    <p className="text-[10px] text-theme-muted">
                      ⚙️ **How**: <span className="text-theme-fg font-medium">{tool.howToUse}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between relative z-10">
                  <span className="text-[9px] font-bold text-amber-400">
                    Responsible Usage Recommended
                  </span>
                  
                  <a
                    href={tool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs font-bold text-theme-accent hover:underline"
                  >
                    Open Platform
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
