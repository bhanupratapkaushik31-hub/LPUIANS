import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import { trackGamificationProgress } from "@/lib/gamification";

export async function POST(
  request: Request
) {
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

    // Get request body
    const body = await request.json();

    const pyqId = body.pyqId;
    const completed = body.completed;

    // Validate PYQ ID
    if (
      !pyqId ||
      typeof pyqId !== "string"
    ) {
      return NextResponse.json(
        {
          error: "PYQ ID is required",
        },
        {
          status: 400,
        }
      );
    }

    // Validate completed value
    if (typeof completed !== "boolean") {
      return NextResponse.json(
        {
          error:
            "Completed value must be true or false",
        },
        {
          status: 400,
        }
      );
    }

    // Check whether PYQ exists
    const pyq = await prisma.pYQ.findUnique({
      where: {
        id: pyqId,
      },
      select: {
        id: true,
      },
    });

    if (!pyq) {
      return NextResponse.json(
        {
          error: "PYQ not found",
        },
        {
          status: 404,
        }
      );
    }

    // Check if progress already exists to prevent duplicate XP awards
    const existingProgress = await prisma.pYQProgress.findUnique({
      where: {
        userId_pyqId: {
          userId: session.userId,
          pyqId,
        },
      },
      select: {
        completed: true,
      },
    });

    const isNewCompletion = completed && (!existingProgress || !existingProgress.completed);

    // Create or update progress
    const progress =
      await prisma.pYQProgress.upsert({
        where: {
          userId_pyqId: {
            userId: session.userId,
            pyqId,
          },
        },
        update: {
          completed,
          completedAt: completed
            ? new Date()
            : null,
        },
        create: {
          userId: session.userId,
          pyqId,
          completed,
          completedAt: completed
            ? new Date()
            : null,
        },
      });

    // Track gamification only on new completions
    const gamification = isNewCompletion
      ? await trackGamificationProgress(session.userId, 15)
      : null;

    return NextResponse.json({
      success: true,
      completed: progress.completed,
      gamification,
    });
  } catch (error) {
    console.error(
      "PYQ progress API error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Something went wrong while updating PYQ progress",
      },
      {
        status: 500,
      }
    );
  }
}