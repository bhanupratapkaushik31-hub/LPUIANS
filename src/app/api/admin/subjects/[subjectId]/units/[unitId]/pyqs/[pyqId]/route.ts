import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

type RouteContext = {
  params: Promise<{
    subjectId: string;
    unitId: string;
    pyqId: string;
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

// GET SINGLE PYQ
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
    const { subjectId, unitId, pyqId } =
      await context.params;

    // Get PYQ and verify that it belongs
    // to the correct unit and subject
    const pyq = await prisma.pYQ.findFirst({
      where: {
        id: pyqId,
        unitId,
        unit: {
          subjectId,
        },
      },
    });

    if (!pyq) {
      return NextResponse.json(
        {
          error: "PYQ not found.",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({
      pyq,
    });
  } catch (error) {
    console.error("Get PYQ error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while loading the PYQ.",
      },
      {
        status: 500,
      }
    );
  }
}

// UPDATE PYQ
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
    const { subjectId, unitId, pyqId } =
      await context.params;

    // Check that PYQ exists and belongs
    // to the correct unit and subject
    const existingPYQ = await prisma.pYQ.findFirst({
      where: {
        id: pyqId,
        unitId,
        unit: {
          subjectId,
        },
      },
      select: {
        id: true,
      },
    });

    if (!existingPYQ) {
      return NextResponse.json(
        {
          error: "PYQ not found.",
        },
        {
          status: 404,
        }
      );
    }

    // Get request data
    const body = await request.json();

    const title =
      typeof body.title === "string"
        ? body.title.trim()
        : "";

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";

    const fileUrl =
      typeof body.fileUrl === "string"
        ? body.fileUrl.trim()
        : "";

    const year =
      body.year === null ||
      body.year === undefined ||
      body.year === ""
        ? null
        : Number(body.year);

    // Validate title
    if (!title) {
      return NextResponse.json(
        {
          error: "PYQ title is required.",
        },
        {
          status: 400,
        }
      );
    }

    // Validate year if provided
    if (
      year !== null &&
      (!Number.isInteger(year) ||
        year < 1900 ||
        year > new Date().getFullYear())
    ) {
      return NextResponse.json(
        {
          error: "Please enter a valid year.",
        },
        {
          status: 400,
        }
      );
    }

    // Update PYQ
    const updatedPYQ = await prisma.pYQ.update({
      where: {
        id: pyqId,
      },
      data: {
        title,
        year,
        description: description || null,
        fileUrl: fileUrl || null,
      },
    });

    return NextResponse.json({
      message: "PYQ updated successfully.",
      pyq: updatedPYQ,
    });
  } catch (error) {
    console.error("Update PYQ error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while updating the PYQ.",
      },
      {
        status: 500,
      }
    );
  }
}

// DELETE PYQ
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
    const { subjectId, unitId, pyqId } =
      await context.params;

    // Check that PYQ exists and belongs
    // to the correct unit and subject
    const pyq = await prisma.pYQ.findFirst({
      where: {
        id: pyqId,
        unitId,
        unit: {
          subjectId,
        },
      },
      select: {
        id: true,
      },
    });

    if (!pyq) {
      return NextResponse.json(
        {
          error: "PYQ not found.",
        },
        {
          status: 404,
        }
      );
    }

    // Delete PYQ
    await prisma.pYQ.delete({
      where: {
        id: pyqId,
      },
    });

    return NextResponse.json({
      message: "PYQ deleted successfully.",
    });
  } catch (error) {
    console.error("Delete PYQ error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while deleting the PYQ.",
      },
      {
        status: 500,
      }
    );
  }
}