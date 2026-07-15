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

    const { itemId, completed } = await req.json();

    if (!itemId) {
      return NextResponse.json({ error: "Missing itemId" }, { status: 400 });
    }

    const progress = await prisma.userRoadmapProgress.upsert({
      where: {
        userId_itemId: {
          userId: session.userId,
          itemId: itemId
        }
      },
      update: { completed },
      create: {
        userId: session.userId,
        itemId: itemId,
        completed
      }
    });

    return NextResponse.json({ success: true, progress });
  } catch (error: any) {
    console.error("Roadmap progress API error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
