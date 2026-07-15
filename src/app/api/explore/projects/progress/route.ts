import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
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

    const { projectId, status } = await req.json();

    if (!projectId) {
      return NextResponse.json({ error: "Missing projectId" }, { status: 400 });
    }

    if (status === "REMOVE") {
      await prisma.projectProgress.deleteMany({
        where: {
          userId: session.userId,
          projectId: projectId
        }
      });
      return NextResponse.json({ success: true, removed: true });
    }

    const progress = await prisma.projectProgress.upsert({
      where: {
        userId_projectId: {
          userId: session.userId,
          projectId: projectId
        }
      },
      update: { status },
      create: {
        userId: session.userId,
        projectId: projectId,
        status: status || "BOOKMARKED"
      }
    });

    return NextResponse.json({ success: true, progress });
  } catch (error: any) {
    console.error("Project progress API error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
