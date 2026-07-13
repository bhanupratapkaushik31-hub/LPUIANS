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
    // Get logged-in user's session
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

    // Check that logged-in user is an ADMIN
    const admin = await prisma.user.findUnique({
      where: {
        id: session.userId,
      },
      select: {
        id: true,
        role: true,
      },
    });

    if (!admin || admin.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden." },
        { status: 403 }
      );
    }

    // Get target user ID
    const { id } = await context.params;

    // Prevent admin from changing their own role
    if (id === admin.id) {
      return NextResponse.json(
        {
          error: "You cannot change your own role.",
        },
        { status: 400 }
      );
    }

    // Get request data
    const body = await request.json();
    const role = body.role;

    // Validate role
    if (role !== "USER" && role !== "ADMIN") {
      return NextResponse.json(
        {
          error: "Invalid role.",
        },
        { status: 400 }
      );
    }

    // Check target user exists
    const existingUser = await prisma.user.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
      },
    });

    if (!existingUser) {
      return NextResponse.json(
        {
          error: "User not found.",
        },
        { status: 404 }
      );
    }

    // Update role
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
        role: true,
      },
    });

    return NextResponse.json({
      message: "User role updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update user role error:", error);

    return NextResponse.json(
      {
        error: "Something went wrong while updating the user role.",
      },
      {
        status: 500,
      }
    );
  }
}