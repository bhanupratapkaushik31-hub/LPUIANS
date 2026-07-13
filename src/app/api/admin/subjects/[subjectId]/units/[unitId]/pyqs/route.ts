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

    // Validation
    if (!title) {
      return NextResponse.json(
        { error: "PYQ title is required." },
        { status: 400 }
      );
    }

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

    // Create PYQ
    const pyq = await prisma.pYQ.create({
      data: {
        title,
        year,
        description: description || null,
        fileUrl: fileUrl || null,
        unitId,
      },
    });

    return NextResponse.json(
      {
        message: "PYQ created successfully.",
        pyq,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error("Create PYQ error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while creating the PYQ.",
      },
      {
        status: 500,
      }
    );
  }
}