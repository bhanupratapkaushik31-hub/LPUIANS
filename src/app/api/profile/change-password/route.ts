import argon2 from "argon2";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export async function PATCH(request: Request) {
  try {
    // Get session cookie
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json(
        { error: "You are not logged in." },
        { status: 401 }
      );
    }

    // Verify session
    const session = await verifySessionToken(sessionToken);

    if (!session) {
      return NextResponse.json(
        { error: "Your session is invalid or expired." },
        { status: 401 }
      );
    }

    // Get request body
    const body = await request.json();

    const currentPassword =
      typeof body.currentPassword === "string"
        ? body.currentPassword
        : "";

    const newPassword =
      typeof body.newPassword === "string"
        ? body.newPassword
        : "";

    const confirmPassword =
      typeof body.confirmPassword === "string"
        ? body.confirmPassword
        : "";

    // Validate required fields
    if (!currentPassword || !newPassword || !confirmPassword) {
      return NextResponse.json(
        { error: "All password fields are required." },
        { status: 400 }
      );
    }

    // Validate new password length
    if (newPassword.length < 8) {
      return NextResponse.json(
        {
          error: "New password must be at least 8 characters long.",
        },
        { status: 400 }
      );
    }

    // Check password confirmation
    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        {
          error: "New password and confirm password do not match.",
        },
        { status: 400 }
      );
    }

    // Get current user
    const user = await prisma.user.findUnique({
      where: {
        id: session.userId,
      },
      select: {
        id: true,
        passwordHash: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User account not found." },
        { status: 404 }
      );
    }

    // Verify current password
    const isCurrentPasswordValid = await argon2.verify(
      user.passwordHash,
      currentPassword
    );

    if (!isCurrentPasswordValid) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    // Prevent reusing the current password
    const isSamePassword = await argon2.verify(
      user.passwordHash,
      newPassword
    );

    if (isSamePassword) {
      return NextResponse.json(
        {
          error:
            "New password must be different from your current password.",
        },
        { status: 400 }
      );
    }

    // Hash new password
    const newPasswordHash = await argon2.hash(newPassword);

    // Update password
    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        passwordHash: newPasswordHash,
      },
    });

    return NextResponse.json(
      {
        message: "Password changed successfully.",
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error("Change password error:", error);

    return NextResponse.json(
      {
        error: "Something went wrong while changing your password.",
      },
      {
        status: 500,
      }
    );
  }
}