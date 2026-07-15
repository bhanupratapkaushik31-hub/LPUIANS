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

    const { roadmapId, bookmarked } = await req.json();

    if (!roadmapId) {
      return NextResponse.json({ error: "Missing roadmapId" }, { status: 400 });
    }

    if (bookmarked) {
      await prisma.roadmapBookmark.upsert({
        where: {
          userId_roadmapId: {
            userId: session.userId,
            roadmapId
          }
        },
        update: {},
        create: {
          userId: session.userId,
          roadmapId
        }
      });
    } else {
      await prisma.roadmapBookmark.deleteMany({
        where: {
          userId: session.userId,
          roadmapId
        }
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Roadmap bookmark API error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
