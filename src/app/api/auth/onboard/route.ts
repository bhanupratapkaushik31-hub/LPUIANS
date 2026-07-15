import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import { resolveUserElectives } from "@/lib/curriculumResolver";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const session = await verifySessionToken(sessionToken);

    if (!session) {
      return NextResponse.json(
        { error: "Session expired. Please log in again." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const programCode = typeof body.programCode === "string" ? body.programCode.trim() : "";

    if (programCode !== "P132" && programCode !== "P132-NNP") {
      return NextResponse.json(
        { error: "Invalid program selected." },
        { status: 400 }
      );
    }

    // Check user role
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { role: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    // Update programCode
    await prisma.user.update({
      where: { id: session.userId },
      data: { programCode },
    });

    // Synchronize and resolve default curriculum electives
    await resolveUserElectives(session.userId, programCode);

    return NextResponse.json({
      success: true,
      message: "Academic program set successfully.",
    });
  } catch (error) {
    console.error("Onboarding API error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while saving your selection." },
      { status: 500 }
    );
  }
}
