import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

type RouteContext = {
  params: Promise<{
    subjectId: string;
    unitId: string;
    mcqId: string;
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

// GET SINGLE MCQ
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
    const { subjectId, unitId, mcqId } =
      await context.params;

    // Get MCQ and verify that it belongs
    // to the correct unit and subject
    const mcq = await prisma.mCQ.findFirst({
      where: {
        id: mcqId,
        unitId,
        unit: {
          subjectId,
        },
      },
    });

    if (!mcq) {
      return NextResponse.json(
        {
          error: "MCQ not found.",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({
      mcq,
    });
  } catch (error) {
    console.error("Get MCQ error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while loading the MCQ.",
      },
      {
        status: 500,
      }
    );
  }
}

// UPDATE MCQ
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
    const { subjectId, unitId, mcqId } =
      await context.params;

    // Check that MCQ exists and belongs
    // to the correct unit and subject
    const existingMCQ = await prisma.mCQ.findFirst({
      where: {
        id: mcqId,
        unitId,
        unit: {
          subjectId,
        },
      },
      select: {
        id: true,
      },
    });

    if (!existingMCQ) {
      return NextResponse.json(
        {
          error: "MCQ not found.",
        },
        {
          status: 404,
        }
      );
    }

    // Get request data
    const body = await request.json();

    const question =
      typeof body.question === "string"
        ? body.question.trim()
        : "";

    const optionA =
      typeof body.optionA === "string"
        ? body.optionA.trim()
        : "";

    const optionB =
      typeof body.optionB === "string"
        ? body.optionB.trim()
        : "";

    const optionC =
      typeof body.optionC === "string"
        ? body.optionC.trim()
        : "";

    const optionD =
      typeof body.optionD === "string"
        ? body.optionD.trim()
        : "";

    const correctOption =
      typeof body.correctOption === "string"
        ? body.correctOption.trim().toUpperCase()
        : "";

    const explanation =
      typeof body.explanation === "string"
        ? body.explanation.trim()
        : "";

    // Validate question
    if (!question) {
      return NextResponse.json(
        {
          error: "Question is required.",
        },
        {
          status: 400,
        }
      );
    }

    // Validate options
    if (!optionA || !optionB || !optionC || !optionD) {
      return NextResponse.json(
        {
          error: "All four options are required.",
        },
        {
          status: 400,
        }
      );
    }

    // Validate correct option
    if (
      !["A", "B", "C", "D"].includes(correctOption)
    ) {
      return NextResponse.json(
        {
          error:
            "Correct option must be A, B, C, or D.",
        },
        {
          status: 400,
        }
      );
    }

    // Update MCQ
    const updatedMCQ = await prisma.mCQ.update({
      where: {
        id: mcqId,
      },
      data: {
        question,
        optionA,
        optionB,
        optionC,
        optionD,
        correctOption,
        explanation: explanation || null,
      },
    });

    return NextResponse.json({
      message: "MCQ updated successfully.",
      mcq: updatedMCQ,
    });
  } catch (error) {
    console.error("Update MCQ error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while updating the MCQ.",
      },
      {
        status: 500,
      }
    );
  }
}

// DELETE MCQ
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
    const { subjectId, unitId, mcqId } =
      await context.params;

    // Check that MCQ exists and belongs
    // to the correct unit and subject
    const mcq = await prisma.mCQ.findFirst({
      where: {
        id: mcqId,
        unitId,
        unit: {
          subjectId,
        },
      },
      select: {
        id: true,
      },
    });

    if (!mcq) {
      return NextResponse.json(
        {
          error: "MCQ not found.",
        },
        {
          status: 404,
        }
      );
    }

    // Delete MCQ
    await prisma.mCQ.delete({
      where: {
        id: mcqId,
      },
    });

    return NextResponse.json({
      message: "MCQ deleted successfully.",
    });
  } catch (error) {
    console.error("Delete MCQ error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while deleting the MCQ.",
      },
      {
        status: 500,
      }
    );
  }
}