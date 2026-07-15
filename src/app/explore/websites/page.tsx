import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import StudentNavbar from "@/components/StudentNavbar";
import WebsitesDirectoryClient from "./WebsitesDirectoryClient";

export default async function WebsitesDirectoryPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);
  if (!session) {
    redirect("/login");
  }

  const [websites, bookmarks] = await Promise.all([
    prisma.usefulWebsite.findMany({
      where: { published: true },
      orderBy: { name: "asc" }
    }),
    prisma.websiteBookmark.findMany({
      where: { userId: session.userId },
      select: { websiteId: true }
    })
  ]);

  const bookmarkedSet = new Set(bookmarks.map((b) => b.websiteId));

  return (
    <div className="min-h-screen text-theme-fg">
      <StudentNavbar />
      
      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="border-b border-theme-border pb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-theme-accent">Explore Curated Directories</p>
            <h1 className="mt-2 text-4xl font-black">Useful Websites</h1>
            <p className="mt-2 text-xs text-theme-muted leading-relaxed">
              Curated directory of high-quality learning, coding practice, designing, and internship resources to help you excel.
            </p>
          </div>

          {/* Client side directory container */}
          <WebsitesDirectoryClient initialWebsites={websites} initialBookmarkedIds={Array.from(bookmarkedSet)} />
        </div>
      </main>
    </div>
  );
}
