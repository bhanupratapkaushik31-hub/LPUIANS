import argon2 from "argon2";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { createSessionToken } from "@/lib/session";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Normalize input
    const registrationNumber =
      typeof body.registrationNumber === "string"
        ? body.registrationNumber.trim().toUpperCase()
        : "";

    const password =
      typeof body.password === "string"
        ? body.password
        : "";

    // Required field validation
    if (!registrationNumber) {
      return NextResponse.json(
        {
          success: false,
          message: "Registration number is required.",
          field: "registrationNumber",
        },
        {
          status: 400,
        }
      );
    }

    if (!password) {
      return NextResponse.json(
        {
          success: false,
          message: "Password is required.",
          field: "password",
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
        fullName: true,
        registrationNumber: true,
        section: true,
        admissionYear: true,
        passwordHash: true,
        role: true,
      },
    });

    // Keep login failure generic for security
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid registration number or password.",
        },
        {
          status: 401,
        }
      );
    }

    // Verify password
    const isPasswordValid = await argon2.verify(
      user.passwordHash,
      password
    );

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid registration number or password.",
        },
        {
          status: 401,
        }
      );
    }

    // Create signed session token
    const sessionToken = await createSessionToken({
      userId: user.id,
      registrationNumber: user.registrationNumber,
      role: user.role,
    });

    // Create successful response
    const response = NextResponse.json(
      {
        success: true,
        message: "Login successful!",
        user: {
          id: user.id,
          fullName: user.fullName,
          registrationNumber:
            user.registrationNumber,
          section: user.section,
          admissionYear: user.admissionYear,
          role: user.role,
        },
      },
      {
        status: 200,
      }
    );

    // Store session securely in HTTP-only cookie
    response.cookies.set(
      "session",
      sessionToken,
      {
        httpOnly: true,
        secure:
          process.env.NODE_ENV ===
          "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      }
    );

    return response;
  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Something went wrong while logging in. Please try again.",
      },
      {
        status: 500,
      }
    );
  }
}