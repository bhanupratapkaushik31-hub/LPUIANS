import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

type RouteContext = {
  params: Promise<{
    subjectId: string;
    unitId: string;
    topicId: string;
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

// GET SINGLE TOPIC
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
    const { subjectId, unitId, topicId } =
      await context.params;

    // Get topic and verify that it belongs
    // to the correct unit and subject
    const topic = await prisma.topic.findFirst({
      where: {
        id: topicId,
        unitId,
        unit: {
          subjectId,
        },
      },
      select: {
        id: true,
        title: true,
        content: true,
        order: true,
        unitId: true,
      },
    });

    if (!topic) {
      return NextResponse.json(
        { error: "Topic not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      topic,
    });
  } catch (error) {
    console.error("Get topic error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while loading the topic.",
      },
      {
        status: 500,
      }
    );
  }
}

// UPDATE TOPIC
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
    const { subjectId, unitId, topicId } =
      await context.params;

    // Check topic exists and belongs
    // to the correct unit and subject
    const existingTopic = await prisma.topic.findFirst({
      where: {
        id: topicId,
        unitId,
        unit: {
          subjectId,
        },
      },
      select: {
        id: true,
      },
    });

    if (!existingTopic) {
      return NextResponse.json(
        { error: "Topic not found." },
        { status: 404 }
      );
    }

    // Get request body
    const body = await request.json();

    const title =
      typeof body.title === "string"
        ? body.title.trim()
        : "";

    const content =
      typeof body.content === "string"
        ? body.content.trim()
        : "";

    const order = Number(body.order);

    // Validate title
    if (!title) {
      return NextResponse.json(
        { error: "Topic title is required." },
        { status: 400 }
      );
    }

    // Validate order
    if (!Number.isInteger(order) || order < 1) {
      return NextResponse.json(
        {
          error: "Please enter a valid topic order.",
        },
        { status: 400 }
      );
    }

    // Update topic
    const updatedTopic = await prisma.topic.update({
      where: {
        id: topicId,
      },
      data: {
        title,
        content: content || null,
        order,
      },
    });

    return NextResponse.json({
      message: "Topic updated successfully.",
      topic: updatedTopic,
    });
  } catch (error) {
    console.error("Update topic error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while updating the topic.",
      },
      {
        status: 500,
      }
    );
  }
}

// DELETE TOPIC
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
    const { subjectId, unitId, topicId } =
      await context.params;

    // Check topic exists and belongs
    // to the correct unit and subject
    const topic = await prisma.topic.findFirst({
      where: {
        id: topicId,
        unitId,
        unit: {
          subjectId,
        },
      },
      select: {
        id: true,
      },
    });

    if (!topic) {
      return NextResponse.json(
        { error: "Topic not found." },
        { status: 404 }
      );
    }

    // Delete topic
    await prisma.topic.delete({
      where: {
        id: topicId,
      },
    });

    return NextResponse.json({
      message: "Topic deleted successfully.",
    });
  } catch (error) {
    console.error("Delete topic error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while deleting the topic.",
      },
      {
        status: 500,
      }
    );
  }
}