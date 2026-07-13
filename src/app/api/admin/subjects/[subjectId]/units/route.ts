import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

type RouteContext = {
  params: Promise<{
    subjectId: string;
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

    // Get subject ID
    const { subjectId } = await context.params;

    // Check subject exists
    const subject = await prisma.subject.findUnique({
      where: {
        id: subjectId,
      },
      select: {
        id: true,
      },
    });

    if (!subject) {
      return NextResponse.json(
        { error: "Subject not found." },
        { status: 404 }
      );
    }

    // Get form data
    const body = await request.json();

    const number = Number(body.number);
    const title =
      typeof body.title === "string"
        ? body.title.trim()
        : "";

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";

    // Validation
    if (!Number.isInteger(number) || number < 1) {
      return NextResponse.json(
        { error: "Please enter a valid unit number." },
        { status: 400 }
      );
    }

    if (!title) {
      return NextResponse.json(
        { error: "Unit title is required." },
        { status: 400 }
      );
    }

    // Check duplicate unit number
    const existingUnit = await prisma.unit.findUnique({
      where: {
        subjectId_number: {
          subjectId,
          number,
        },
      },
    });

    if (existingUnit) {
      return NextResponse.json(
        {
          error: `Unit ${number} already exists for this subject.`,
        },
        { status: 409 }
      );
    }

    // Create unit
    const unit = await prisma.unit.create({
      data: {
        number,
        title,
        description: description || null,
        subjectId,
      },
    });

    return NextResponse.json(
      {
        message: "Unit created successfully.",
        unit,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error("Create unit error:", error);

    return NextResponse.json(
      {
        error: "Something went wrong while creating the unit.",
      },
      {
        status: 500,
      }
    );
  }
}