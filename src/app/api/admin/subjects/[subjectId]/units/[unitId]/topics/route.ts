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

    // Get request data
    const body = await request.json();

    const title =
      typeof body.title === "string"
        ? body.title.trim()
        : "";

    const content =
      typeof body.content === "string"
        ? body.content.trim()
        : "";

    // Validation
    if (!title) {
      return NextResponse.json(
        { error: "Topic title is required." },
        { status: 400 }
      );
    }

    // Find the last topic order
    const lastTopic = await prisma.topic.findFirst({
      where: {
        unitId,
      },
      orderBy: {
        order: "desc",
      },
      select: {
        order: true,
      },
    });

    const nextOrder = lastTopic
      ? lastTopic.order + 1
      : 1;

    // Create topic
    const topic = await prisma.topic.create({
      data: {
        title,
        content: content || null,
        order: nextOrder,
        unitId,
      },
    });

    return NextResponse.json(
      {
        message: "Topic created successfully.",
        topic,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error("Create topic error:", error);

    return NextResponse.json(
      {
        error: "Something went wrong while creating the topic.",
      },
      {
        status: 500,
      }
    );
  }
}