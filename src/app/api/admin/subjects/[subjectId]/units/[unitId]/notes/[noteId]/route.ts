import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

type RouteContext = {
  params: Promise<{
    subjectId: string;
    unitId: string;
    noteId: string;
  }>;
};

// Helper function to check admin authentication
async function getAdminUser() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    return null;
  }

  const session = await verifySessionToken(sessionToken);

  if (!session) {
    return null;
  }

  const currentUser = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      id: true,
      role: true,
    },
  });

  if (!currentUser || currentUser.role !== "ADMIN") {
    return null;
  }

  return currentUser;
}

// GET SINGLE NOTE
export async function GET(
  request: Request,
  context: RouteContext
) {
  try {
    // Check admin authentication
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        {
          error: "Unauthorized or forbidden.",
        },
        {
          status: 403,
        }
      );
    }

    // Get URL parameters
    const { subjectId, unitId, noteId } =
      await context.params;

    // Get note and verify that it belongs
    // to the correct unit and subject
    const note = await prisma.note.findFirst({
      where: {
        id: noteId,
        unitId,
        unit: {
          subjectId,
        },
      },
    });

    if (!note) {
      return NextResponse.json(
        {
          error: "Note not found.",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({
      note,
    });
  } catch (error) {
    console.error("Get note error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while loading the note.",
      },
      {
        status: 500,
      }
    );
  }
}

// UPDATE NOTE
export async function PATCH(
  request: Request,
  context: RouteContext
) {
  try {
    // Check admin authentication
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        {
          error: "Unauthorized or forbidden.",
        },
        {
          status: 403,
        }
      );
    }

    // Get URL parameters
    const { subjectId, unitId, noteId } =
      await context.params;

    // Check that note exists and belongs
    // to the correct unit and subject
    const existingNote = await prisma.note.findFirst({
      where: {
        id: noteId,
        unitId,
        unit: {
          subjectId,
        },
      },
      select: {
        id: true,
      },
    });

    if (!existingNote) {
      return NextResponse.json(
        {
          error: "Note not found.",
        },
        {
          status: 404,
        }
      );
    }

    // Get request data
    const body = await request.json();

    const order = Number(body.order);

    const title =
      typeof body.title === "string"
        ? body.title.trim()
        : "";

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";

    const content =
      typeof body.content === "string"
        ? body.content.trim()
        : "";

    const fileUrl =
      typeof body.fileUrl === "string"
        ? body.fileUrl.trim()
        : "";

    // Validation
    if (!Number.isInteger(order) || order < 1) {
      return NextResponse.json(
        {
          error: "Please enter a valid note order.",
        },
        {
          status: 400,
        }
      );
    }

    if (!title) {
      return NextResponse.json(
        {
          error: "Note title is required.",
        },
        {
          status: 400,
        }
      );
    }

    // Update note
    const updatedNote = await prisma.note.update({
      where: {
        id: noteId,
      },
      data: {
        order,
        title,
        description: description || null,
        content: content || null,
        fileUrl: fileUrl || null,
      },
    });

    return NextResponse.json({
      message: "Note updated successfully.",
      note: updatedNote,
    });
  } catch (error) {
    console.error("Update note error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while updating the note.",
      },
      {
        status: 500,
      }
    );
  }
}

// DELETE NOTE
export async function DELETE(
  request: Request,
  context: RouteContext
) {
  try {
    // Check admin authentication
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        {
          error: "Unauthorized or forbidden.",
        },
        {
          status: 403,
        }
      );
    }

    // Get URL parameters
    const { subjectId, unitId, noteId } =
      await context.params;

    // Check that note exists and belongs
    // to the correct unit and subject
    const note = await prisma.note.findFirst({
      where: {
        id: noteId,
        unitId,
        unit: {
          subjectId,
        },
      },
      select: {
        id: true,
      },
    });

    if (!note) {
      return NextResponse.json(
        {
          error: "Note not found.",
        },
        {
          status: 404,
        }
      );
    }

    // Delete note
    await prisma.note.delete({
      where: {
        id: noteId,
      },
    });

    return NextResponse.json({
      message: "Note deleted successfully.",
    });
  } catch (error) {
    console.error("Delete note error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while deleting the note.",
      },
      {
        status: 500,
      }
    );
  }
}