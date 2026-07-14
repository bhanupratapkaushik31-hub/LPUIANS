import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import { trackGamificationProgress } from "@/lib/gamification";

export async function POST(request: Request) {
  try {
    // Get session cookie
    const cookieStore = await cookies();
    const sessionToken =
      cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    // Verify logged-in user
    const session =
      await verifySessionToken(sessionToken);

    if (!session) {
      return NextResponse.json(
        {
          error: "Invalid session",
        },
        {
          status: 401,
        }
      );
    }

    // Get request data
    const body = await request.json();

    const {
      mcqId,
      selectedOption,
    } = body as {
      mcqId?: string;
      selectedOption?: string;
    };

    // Validate MCQ ID
    if (!mcqId) {
      return NextResponse.json(
        {
          error: "MCQ ID is required",
        },
        {
          status: 400,
        }
      );
    }

    // Validate selected option
    if (
      !selectedOption ||
      !["A", "B", "C", "D"].includes(
        selectedOption
      )
    ) {
      return NextResponse.json(
        {
          error:
            "A valid selected option is required",
        },
        {
          status: 400,
        }
      );
    }

    // Find MCQ
    const mcq = await prisma.mCQ.findUnique({
      where: {
        id: mcqId,
      },
      select: {
        id: true,
        correctOption: true,
      },
    });

    if (!mcq) {
      return NextResponse.json(
        {
          error: "MCQ not found",
        },
        {
          status: 404,
        }
      );
    }

    // Check answer
    const isCorrect =
      selectedOption === mcq.correctOption;

    // Check if progress already exists to prevent duplicate XP awards
    const existingProgress = await prisma.mCQProgress.findUnique({
      where: {
        userId_mcqId: {
          userId: session.userId,
          mcqId,
        },
      },
      select: {
        attempted: true,
        isCorrect: true,
      },
    });

    const isNewAttempt = !existingProgress || !existingProgress.attempted;
    const isNewCorrect = isCorrect && (!existingProgress || !existingProgress.isCorrect);

    // Save or update MCQ progress
    const progress =
      await prisma.mCQProgress.upsert({
        where: {
          userId_mcqId: {
            userId: session.userId,
            mcqId,
          },
        },

        update: {
          selectedOption,
          attempted: true,
          isCorrect,
          attemptedAt: new Date(),
        },

        create: {
          userId: session.userId,
          mcqId,
          selectedOption,
          attempted: true,
          isCorrect,
          attemptedAt: new Date(),
        },
      });

    // Calculate XP earned: 5 XP for first attempt, 10 XP bonus for first correct answer
    let xpEarned = 0;
    if (isNewAttempt) {
      xpEarned += 5;
    }
    if (isNewCorrect) {
      xpEarned += 10;
    }

    const gamification = xpEarned > 0
      ? await trackGamificationProgress(session.userId, xpEarned)
      : null;

    return NextResponse.json({
      success: true,
      isCorrect,
      correctOption: mcq.correctOption,
      progress,
      gamification,
    });
  } catch (error) {
    console.error(
      "MCQ progress error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Something went wrong while saving MCQ progress",
      },
      {
        status: 500,
      }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    // Get session cookie
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    // Verify logged-in user
    const session = await verifySessionToken(sessionToken);

    if (!session) {
      return NextResponse.json(
        {
          error: "Invalid session",
        },
        {
          status: 401,
        }
      );
    }

    // Get unitId from search parameters
    const { searchParams } = new URL(request.url);
    const unitId = searchParams.get("unitId");

    if (!unitId) {
      return NextResponse.json(
        {
          error: "Unit ID is required",
        },
        {
          status: 400,
        }
      );
    }

    // Find all MCQs belonging to this unit
    const mcqs = await prisma.mCQ.findMany({
      where: {
        unitId,
      },
      select: {
        id: true,
      },
    });

    const mcqIds = mcqs.map((mcq) => mcq.id);

    // Delete progress for all MCQs in this unit
    if (mcqIds.length > 0) {
      await prisma.mCQProgress.deleteMany({
        where: {
          userId: session.userId,
          mcqId: {
            in: mcqIds,
          },
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "MCQ progress reset successfully.",
    });
  } catch (error) {
    console.error("MCQ progress reset error:", error);

    return NextResponse.json(
      {
        error: "Something went wrong while resetting MCQ progress.",
      },
      {
        status: 500,
      }
    );
  }
}