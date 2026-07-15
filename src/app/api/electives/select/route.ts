import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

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
    const basketId = typeof body.basketId === "string" ? body.basketId : "";
    const subjectId = typeof body.subjectId === "string" ? body.subjectId : "";

    if (!basketId || !subjectId) {
      return NextResponse.json(
        { error: "Basket and subject selection are required." },
        { status: 400 }
      );
    }

    // 1. Fetch user to verify programCode
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { programCode: true },
    });

    if (!user || !user.programCode) {
      return NextResponse.json(
        { error: "User or program details not found." },
        { status: 400 }
      );
    }

    // 2. Fetch the elective basket to verify it belongs to user's program
    const basket = await prisma.electiveBasket.findUnique({
      where: { id: basketId },
    });

    if (!basket || basket.programCode !== user.programCode) {
      return NextResponse.json(
        { error: "Invalid elective basket." },
        { status: 400 }
      );
    }

    // 3. Verify the subject is a valid option in this basket
    const option = await prisma.electiveBasketOption.findFirst({
      where: {
        basketId,
        subjectId,
      },
    });

    if (!option) {
      return NextResponse.json(
        { error: "Selected subject is not a valid option for this elective basket." },
        { status: 400 }
      );
    }

    // 4. Save/update user selection
    const selection = await prisma.userElectiveSelection.upsert({
      where: {
        userId_basketId: {
          userId: session.userId,
          basketId,
        },
      },
      update: {
        subjectId,
      },
      create: {
        userId: session.userId,
        basketId,
        subjectId,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Selection updated successfully.",
      selection,
    });
  } catch (error) {
    console.error("Elective selection API error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while saving your selection." },
      { status: 500 }
    );
  }
}
