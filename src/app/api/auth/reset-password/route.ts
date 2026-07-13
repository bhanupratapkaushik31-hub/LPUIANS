import argon2 from "argon2";
import { createHash } from "crypto";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    // Get request body
    const body = await request.json();

    const token =
      typeof body.token === "string"
        ? body.token.trim()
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
    if (!token || !newPassword || !confirmPassword) {
      return NextResponse.json(
        {
          error:
            "Reset token and all password fields are required.",
        },
        {
          status: 400,
        }
      );
    }

    // Validate password length
    if (newPassword.length < 8) {
      return NextResponse.json(
        {
          error:
            "New password must be at least 8 characters long.",
        },
        {
          status: 400,
        }
      );
    }

    // Check passwords match
    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        {
          error:
            "New password and confirm password do not match.",
        },
        {
          status: 400,
        }
      );
    }

    // Hash the token received from the browser
    const tokenHash = createHash("sha256")
      .update(token)
      .digest("hex");

    // Find reset token in database
    const passwordResetToken =
      await prisma.passwordResetToken.findUnique({
        where: {
          tokenHash,
        },
      });

    // Token does not exist
    if (!passwordResetToken) {
      return NextResponse.json(
        {
          error:
            "This password reset link is invalid or has already been used.",
        },
        {
          status: 400,
        }
      );
    }

    // Check if token has expired
    if (passwordResetToken.expiresAt < new Date()) {
      // Delete expired token
      await prisma.passwordResetToken.delete({
        where: {
          id: passwordResetToken.id,
        },
      });

      return NextResponse.json(
        {
          error:
            "This password reset link has expired. Please start again.",
        },
        {
          status: 400,
        }
      );
    }

    // Make sure user still exists
    const user = await prisma.user.findUnique({
      where: {
        id: passwordResetToken.userId,
      },
      select: {
        id: true,
        passwordHash: true,
      },
    });

    if (!user) {
      // Delete token if user no longer exists
      await prisma.passwordResetToken.delete({
        where: {
          id: passwordResetToken.id,
        },
      });

      return NextResponse.json(
        {
          error: "User account not found.",
        },
        {
          status: 404,
        }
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
        {
          status: 400,
        }
      );
    }

    // Hash the new password
    const newPasswordHash = await argon2.hash(
      newPassword
    );

    // Update password and delete all reset tokens
    // in one database transaction
    await prisma.$transaction([
      prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          passwordHash: newPasswordHash,
        },
      }),

      prisma.passwordResetToken.deleteMany({
        where: {
          userId: user.id,
        },
      }),
    ]);

    // Password successfully reset
    return NextResponse.json(
      {
        message:
          "Password reset successfully. You can now log in with your new password.",
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error("Reset password error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while resetting your password.",
      },
      {
        status: 500,
      }
    );
  }
}