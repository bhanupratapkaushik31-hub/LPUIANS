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

    const { title, careerGoal, preferences, roadmapData } = await req.json();

    if (!careerGoal || !roadmapData) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const generated = await prisma.userGeneratedRoadmap.create({
      data: {
        userId: session.userId,
        title: title || `${careerGoal} Custom Roadmap`,
        careerGoal,
        preferences: JSON.stringify(preferences || {}),
        roadmapData: typeof roadmapData === "string" ? roadmapData : JSON.stringify(roadmapData)
      }
    });

    return NextResponse.json({ success: true, generated });
  } catch (error: any) {
    console.error("AI Roadmap saving error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
