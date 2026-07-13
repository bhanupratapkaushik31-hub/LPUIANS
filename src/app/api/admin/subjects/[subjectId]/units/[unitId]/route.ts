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

// GET UNIT
export async function GET(
  request: Request,
  context: RouteContext
) {
  try {
    // Check admin authentication
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized or forbidden." },
        { status: 403 }
      );
    }

    // Get URL parameters
    const { subjectId, unitId } = await context.params;

    // Get the unit and make sure it belongs
    // to the correct subject
    const unit = await prisma.unit.findFirst({
      where: {
        id: unitId,
        subjectId,
      },
      select: {
        id: true,
        number: true,
        title: true,
        description: true,
        subjectId: true,
      },
    });

    if (!unit) {
      return NextResponse.json(
        { error: "Unit not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      unit,
    });
  } catch (error) {
    console.error("Get unit error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while loading the unit.",
      },
      {
        status: 500,
      }
    );
  }
}

// UPDATE UNIT
export async function PATCH(
  request: Request,
  context: RouteContext
) {
  try {
    // Check admin authentication
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized or forbidden." },
        { status: 403 }
      );
    }

    // Get URL parameters
    const { subjectId, unitId } = await context.params;

    // Check that the unit exists
    // and belongs to the correct subject
    const existingUnit = await prisma.unit.findFirst({
      where: {
        id: unitId,
        subjectId,
      },
      select: {
        id: true,
        number: true,
      },
    });

    if (!existingUnit) {
      return NextResponse.json(
        { error: "Unit not found." },
        { status: 404 }
      );
    }

    // Get request data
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

    // Validate unit number
    if (!Number.isInteger(number) || number < 1) {
      return NextResponse.json(
        { error: "Please enter a valid unit number." },
        { status: 400 }
      );
    }

    // Validate title
    if (!title) {
      return NextResponse.json(
        { error: "Unit title is required." },
        { status: 400 }
      );
    }

    // Check if another unit already uses this number
    const duplicateUnit = await prisma.unit.findUnique({
      where: {
        subjectId_number: {
          subjectId,
          number,
        },
      },
      select: {
        id: true,
      },
    });

    if (
      duplicateUnit &&
      duplicateUnit.id !== existingUnit.id
    ) {
      return NextResponse.json(
        {
          error: `Unit ${number} already exists for this subject.`,
        },
        { status: 409 }
      );
    }

    // Update unit
    const updatedUnit = await prisma.unit.update({
      where: {
        id: unitId,
      },
      data: {
        number,
        title,
        description: description || null,
      },
    });

    return NextResponse.json({
      message: "Unit updated successfully.",
      unit: updatedUnit,
    });
  } catch (error) {
    console.error("Update unit error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while updating the unit.",
      },
      {
        status: 500,
      }
    );
  }
}

// DELETE UNIT
export async function DELETE(
  request: Request,
  context: RouteContext
) {
  try {
    // Check admin authentication
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized or forbidden." },
        { status: 403 }
      );
    }

    // Get URL parameters
    const { subjectId, unitId } = await context.params;

    // Check that the unit exists
    // and belongs to the correct subject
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

    // Delete unit
    await prisma.unit.delete({
      where: {
        id: unitId,
      },
    });

    return NextResponse.json({
      message: "Unit deleted successfully.",
    });
  } catch (error) {
    console.error("Delete unit error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while deleting the unit.",
      },
      {
        status: 500,
      }
    );
  }
}