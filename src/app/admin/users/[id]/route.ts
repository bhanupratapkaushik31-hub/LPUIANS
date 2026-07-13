import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(
  request: Request,
  context: RouteContext
) {
  try {
    // Get session
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }

    // Verify session
    const session = await verifySessionToken(sessionToken);

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }

    // Check if current user is an admin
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
      return NextResponse.json(
        { error: "Forbidden. Admin access required." },
        { status: 403 }
      );
    }

    // Get target user ID
    const { id } = await context.params;

    // Prevent admin from changing their own role
    if (id === session.userId) {
      return NextResponse.json(
        {
          error: "You cannot change your own admin role.",
        },
        { status: 400 }
      );
    }

    // Get requested new role
    const body = await request.json();
    const role = body.role;

    // Validate role
    if (role !== "USER" && role !== "ADMIN") {
      return NextResponse.json(
        {
          error: "Invalid role. Role must be USER or ADMIN.",
        },
        { status: 400 }
      );
    }

    // Check if target user exists
    const targetUser = await prisma.user.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        role: true,
      },
    });

    if (!targetUser) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    // Update user role
    const updatedUser = await prisma.user.update({
      where: {
        id,
      },
      data: {
        role,
      },
      select: {
        id: true,
        fullName: true,
        registrationNumber: true,
        role: true,
      },
    });

    return NextResponse.json({
      message: `User role changed successfully to ${role}.`,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Change user role error:", error);

    return NextResponse.json(
      {
        error: "Something went wrong while changing the user role.",
      },
      {
        status: 500,
      }
    );
  }
}