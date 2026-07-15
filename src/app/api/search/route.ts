import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const session = await verifySessionToken(sessionToken);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q")?.trim() || "";

    if (query.length < 2) {
      return NextResponse.json({ results: [] });
    }

    const [subjects, roadmaps, tools, websites, projects] = await Promise.all([
      prisma.subject.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { code: { contains: query, mode: "insensitive" } }
          ]
        },
        select: { code: true, name: true },
        take: 3
      }),
      prisma.roadmap.findMany({
        where: {
          title: { contains: query, mode: "insensitive" }
        },
        select: { slug: true, title: true },
        take: 3
      }),
      prisma.toolGuide.findMany({
        where: {
          name: { contains: query, mode: "insensitive" }
        },
        select: { name: true },
        take: 3
      }),
      prisma.usefulWebsite.findMany({
        where: {
          name: { contains: query, mode: "insensitive" }
        },
        select: { name: true, url: true },
        take: 3
      }),
      prisma.projectIdea.findMany({
        where: {
          title: { contains: query, mode: "insensitive" }
        },
        select: { title: true },
        take: 3
      })
    ]);

    const results = [
      ...subjects.map((s) => ({ title: `[${s.code}] ${s.name}`, type: "Subject", href: `/subject/${s.code}` })),
      ...roadmaps.map((r) => ({ title: r.title, type: "Roadmap", href: `/roadmaps/${r.slug}` })),
      ...tools.map((t) => ({ title: t.name, type: "Tool Guide", href: `/tools/${encodeURIComponent(t.name.toLowerCase())}` })),
      ...websites.map((w) => ({ title: w.name, type: "Useful Website", href: w.url, external: true })),
      ...projects.map((p) => ({ title: p.title, type: "Project Idea", href: "/explore/projects" }))
    ];

    return NextResponse.json({ results });
  } catch (error: any) {
    console.error("Global search API error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
