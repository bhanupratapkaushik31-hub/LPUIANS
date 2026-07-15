import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import { resolveUserElectives } from "@/lib/curriculumResolver";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json(
        { authenticated: false },
        { status: 401 }
      );
    }

    const session = await verifySessionToken(sessionToken);

    if (!session) {
      return NextResponse.json(
        { authenticated: false },
        { status: 401 }
      );
    }

    return NextResponse.json({
      authenticated: true,
      role: session.role,
    });
  } catch (error) {
    console.error("GET profile session error:", error);
    return NextResponse.json(
      { authenticated: false },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    // Authenticate session
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json(
        { error: "You must be logged in to modify profile details." },
        { status: 401 }
      );
    }

    const session = await verifySessionToken(sessionToken);

    if (!session) {
      return NextResponse.json(
        { error: "Invalid or expired session. Please log in again." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const section = typeof body.section === "string" ? body.section.trim() : "";
    const admissionYear = Number(body.admissionYear);
    const mobileNumber = typeof body.mobileNumber === "string" ? body.mobileNumber.trim() : "";
    const programCode = typeof body.programCode === "string" ? body.programCode.trim() : "";

    // 1. Validation checks
    if (!section) {
      return NextResponse.json(
        { error: "Academic section is required." },
        { status: 400 }
      );
    }

    if (section.length > 15) {
      return NextResponse.json(
        { error: "Section code cannot exceed 15 characters." },
        { status: 400 }
      );
    }

    if (isNaN(admissionYear) || admissionYear < 2000 || admissionYear > 2030) {
      return NextResponse.json(
        { error: "A valid admission year between 2000 and 2030 is required." },
        { status: 400 }
      );
    }

    if (!mobileNumber || !/^\d{10,15}$/.test(mobileNumber)) {
      return NextResponse.json(
        { error: "A valid mobile number containing 10 to 15 digits is required." },
        { status: 400 }
      );
    }

    if (programCode !== "P132" && programCode !== "P132-NNP") {
      return NextResponse.json(
        { error: "Invalid academic program selected." },
        { status: 400 }
      );
    }

    // 2. Uniqueness verification for mobile number and programCode check in parallel
    const [duplicateMobile, existingUser] = await Promise.all([
      prisma.user.findFirst({
        where: {
          mobileNumber,
          id: {
            not: session.userId,
          },
        },
        select: {
          id: true,
        },
      }),
      prisma.user.findUnique({
        where: { id: session.userId },
        select: { programCode: true },
      })
    ]);

    if (duplicateMobile) {
      return NextResponse.json(
        { error: "This mobile number is already registered to another student." },
        { status: 409 }
      );
    }

    if (!existingUser) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    let updatedUser;

    // If programCode is changed, delete current elective selections in a transaction
    if (existingUser.programCode !== programCode) {
      updatedUser = await prisma.$transaction(async (tx) => {
        // Delete all selections
        await tx.userElectiveSelection.deleteMany({
          where: { userId: session.userId },
        });

        // Update user profile
        return await tx.user.update({
          where: { id: session.userId },
          data: {
            section,
            admissionYear,
            mobileNumber,
            programCode,
          },
          select: {
            fullName: true,
            section: true,
            admissionYear: true,
            mobileNumber: true,
            programCode: true,
          },
        });
      });

      // Synchronize auto-resolved electives for the new program
      await resolveUserElectives(session.userId, programCode);
    } else {
      updatedUser = await prisma.user.update({
        where: { id: session.userId },
        data: {
          section,
          admissionYear,
          mobileNumber,
        },
        select: {
          fullName: true,
          section: true,
          admissionYear: true,
          mobileNumber: true,
          programCode: true,
        },
      });
    }

    return NextResponse.json({
      message: "Profile details updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Profile edit API error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while updating details." },
      { status: 500 }
    );
  }
}
