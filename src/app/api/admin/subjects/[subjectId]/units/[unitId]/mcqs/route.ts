import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

type RouteContext = {
  params: Promise<{
    subjectId: string;
    unitId: string;
  }>;
};

export async function POST(
  request: Request,
  context: RouteContext
) {
  try {
    // Check session
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }

    const session = await verifySessionToken(sessionToken);

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }

    // Check admin role
    const currentUser = await prisma.user.findUnique({
      where: {
        id: session.userId,
      },
      select: {
        role: true,
      },
    });

    if (!currentUser || currentUser.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden." },
        { status: 403 }
      );
    }

    // Get URL parameters
    const { subjectId, unitId } = await context.params;

    // Check unit exists and belongs to subject
    const unit = await prisma.unit.findFirst({
      where: {
        id: unitId,
        subjectId,
      },
      select: {
        id: true,
      },
    });

    if (!unit) {
      return NextResponse.json(
        { error: "Unit not found." },
        { status: 404 }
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

    // Validation
    if (
      !question ||
      !optionA ||
      !optionB ||
      !optionC ||
      !optionD
    ) {
      return NextResponse.json(
        {
          error:
            "Question and all four options are required.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      !["A", "B", "C", "D"].includes(correctOption)
    ) {
      return NextResponse.json(
        {
          error:
            "Correct option must be A, B, C or D.",
        },
        {
          status: 400,
        }
      );
    }

    // Create MCQ
    const mcq = await prisma.mCQ.create({
      data: {
        question,
        optionA,
        optionB,
        optionC,
        optionD,
        correctOption,
        explanation: explanation || null,
        unitId,
      },
    });

    return NextResponse.json(
      {
        message: "MCQ created successfully.",
        mcq,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error("Create MCQ error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while creating the MCQ.",
      },
      {
        status: 500,
      }
    );
  }
}