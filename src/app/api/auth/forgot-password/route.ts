import { createHash, randomBytes } from "crypto";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const registrationNumber =
      typeof body.registrationNumber === "string"
        ? body.registrationNumber.trim()
        : "";

    const mobileNumber =
      typeof body.mobileNumber === "string"
        ? body.mobileNumber.trim()
        : "";

    // Validate required fields
    if (!registrationNumber || !mobileNumber) {
      return NextResponse.json(
        {
          error:
            "Registration number and mobile number are required.",
        },
        {
          status: 400,
        }
      );
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: {
        registrationNumber,
      },
      select: {
        id: true,
        mobileNumber: true,
      },
    });

    // Verify account details
    if (!user || user.mobileNumber !== mobileNumber) {
      return NextResponse.json(
        {
          error:
            "Registration number or registered mobile number is incorrect.",
        },
        {
          status: 404,
        }
      );
    }

    // Delete old reset tokens for this user
    await prisma.passwordResetToken.deleteMany({
      where: {
        userId: user.id,
      },
    });

    // Generate secure random reset token
    const resetToken = randomBytes(32).toString("hex");

    // Store only the hashed token in database
    const tokenHash = createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Token expires after 15 minutes
    const expiresAt = new Date(
      Date.now() + 15 * 60 * 1000
    );

    // Save reset token
    await prisma.passwordResetToken.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt,
      },
    });

    return NextResponse.json(
      {
        message:
          "Account verified successfully. Redirecting to password reset...",
        resetToken,
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error("Forgot password error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while verifying your account.",
      },
      {
        status: 500,
      }
    );
  }
}