import { cookies } from "next/headers";
import { NextResponse } from "next/server";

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
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Verify session
    const session =
      await verifySessionToken(sessionToken);

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get note ID and completion status from request body
    const body = await request.json();

    const { noteId, completed } = body;

    // Validate note ID
    if (
      !noteId ||
      typeof noteId !== "string"
    ) {
      return NextResponse.json(
        { error: "Valid noteId is required" },
        { status: 400 }
      );
    }

    // Validate completed value
    if (typeof completed !== "boolean") {
      return NextResponse.json(
        {
          error:
            "Completed must be a boolean value",
        },
        { status: 400 }
      );
    }

    // Check if note exists
    const note = await prisma.note.findUnique({
      where: {
        id: noteId,
      },
      select: {
        id: true,
      },
    });

    if (!note) {
      return NextResponse.json(
        { error: "Note not found" },
        { status: 404 }
      );
    }

    // Check if progress already exists to prevent XP farming on repeated toggles
    const existingProgress = await prisma.noteProgress.findUnique({
      where: {
        userId_noteId: {
          userId: session.userId,
          noteId,
        },
      },
      select: {
        completed: true,
      },
    });

    const isNewCompletion = completed && (!existingProgress || !existingProgress.completed);

    // Create or update note progress
    const progress =
      await prisma.noteProgress.upsert({
        where: {
          userId_noteId: {
            userId: session.userId,
            noteId,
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
          noteId,
          completed,
          completedAt: completed
            ? new Date()
            : null,
        },
      });

    // Track gamification only on new completions
    const gamification = isNewCompletion
      ? await trackGamificationProgress(session.userId, 10)
      : null;

    return NextResponse.json({
      success: true,
      progress,
      gamification,
    });
  } catch (error) {
    console.error(
      "Note progress update error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to update note progress",
      },
      { status: 500 }
    );
  }
}