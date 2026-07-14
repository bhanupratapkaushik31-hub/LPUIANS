import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import { trackGamificationProgress } from "@/lib/gamification";

export async function PATCH(request: Request) {
  try {
    // Get session cookie
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json(
        {
          error: "You are not logged in.",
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
          error: "Your session is invalid or expired.",
        },
        {
          status: 401,
        }
      );
    }

    // Get request body
    const body = await request.json();

    const topicId =
      typeof body.topicId === "string"
        ? body.topicId.trim()
        : "";

    const completed =
      typeof body.completed === "boolean"
        ? body.completed
        : null;

    // Validate request data
    if (!topicId || completed === null) {
      return NextResponse.json(
        {
          error:
            "Topic ID and completed status are required.",
        },
        {
          status: 400,
        }
      );
    }

    // Check if topic exists
    const topic = await prisma.topic.findUnique({
      where: {
        id: topicId,
      },
      select: {
        id: true,
      },
    });

    if (!topic) {
      return NextResponse.json(
        {
          error: "Topic not found.",
        },
        {
          status: 404,
        }
      );
    }

    // Check if progress already exists to prevent XP farming on repeated toggles
    const existingProgress = await prisma.topicProgress.findUnique({
      where: {
        userId_topicId: {
          userId: session.userId,
          topicId,
        },
      },
      select: {
        completed: true,
      },
    });

    const isNewCompletion = completed && (!existingProgress || !existingProgress.completed);

    // Create or update topic progress
    const progress = await prisma.topicProgress.upsert({
      where: {
        userId_topicId: {
          userId: session.userId,
          topicId,
        },
      },
      update: {
        completed,
        completedAt: completed ? new Date() : null,
      },
      create: {
        userId: session.userId,
        topicId,
        completed,
        completedAt: completed ? new Date() : null,
      },
    });

    // Track gamification only on new completions
    const gamification = isNewCompletion
      ? await trackGamificationProgress(session.userId, 10)
      : null;

    return NextResponse.json(
      {
        message: completed
          ? "Topic marked as complete."
          : "Topic marked as incomplete.",
        progress: {
          topicId: progress.topicId,
          completed: progress.completed,
          completedAt: progress.completedAt,
        },
        gamification,
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error("Topic progress error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while updating topic progress.",
      },
      {
        status: 500,
      }
    );
  }
}