import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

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

    return NextResponse.json({
      success: true,
      isCorrect,
      correctOption: mcq.correctOption,
      progress,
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