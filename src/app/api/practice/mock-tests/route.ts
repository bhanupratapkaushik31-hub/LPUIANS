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

    const { subjectId, score, totalQuestions, correctCount, incorrectCount, accuracy, timeTaken, weakTopics } = await req.json();

    if (!subjectId || score === undefined || totalQuestions === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await prisma.mockTestResult.create({
      data: {
        userId: session.userId,
        subjectId,
        score,
        totalQuestions,
        correctCount,
        incorrectCount,
        accuracy,
        timeTaken,
        weakTopics: weakTopics ? JSON.stringify(weakTopics) : null
      }
    });

    // Award user some XP points for taking a mock test!
    await prisma.user.update({
      where: { id: session.userId },
      data: {
        xpPoints: {
          increment: 50 // award 50 XP
        }
      }
    });

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    console.error("Mock test result API error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
