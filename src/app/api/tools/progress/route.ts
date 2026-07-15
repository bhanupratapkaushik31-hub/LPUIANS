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

    const { toolId, status, bookmarked } = await req.json();

    if (!toolId) {
      return NextResponse.json({ error: "Missing toolId" }, { status: 400 });
    }

    const updateData: any = {};
    if (status !== undefined) updateData.status = status;
    if (bookmarked !== undefined) updateData.bookmarked = bookmarked;

    const progress = await prisma.toolProgress.upsert({
      where: {
        userId_toolId: {
          userId: session.userId,
          toolId: toolId
        }
      },
      update: updateData,
      create: {
        userId: session.userId,
        toolId: toolId,
        ...updateData
      }
    });

    return NextResponse.json({ success: true, progress });
  } catch (error: any) {
    console.error("Tool progress API error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
