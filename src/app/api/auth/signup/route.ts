import { NextResponse } from "next/server";
import argon2 from "argon2";

import { prisma } from "@/lib/prisma";
import { signupSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    // Read request body
    const body = await request.json();

    // Validate and normalize incoming data
    const parsedData = signupSchema.safeParse({
      fullName:
        typeof body.fullName === "string"
          ? body.fullName.trim()
          : body.fullName,

      registrationNumber:
        typeof body.registrationNumber === "string"
          ? body.registrationNumber.trim().toUpperCase()
          : body.registrationNumber,

      section:
        typeof body.section === "string"
          ? body.section.trim().toUpperCase()
          : body.section,

      admissionYear: Number(body.admissionYear),

      mobileNumber:
        typeof body.mobileNumber === "string"
          ? body.mobileNumber.trim()
          : body.mobileNumber,

      password: body.password,

      confirmPassword: body.confirmPassword,

      programCode:
        typeof body.programCode === "string"
          ? body.programCode.trim()
          : body.programCode,
    });

    // Validation failed
    if (!parsedData.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsedData.error.issues[0]?.message ||
            "Invalid form data.",
          field:
            parsedData.error.issues[0]?.path[0] ||
            null,
        },
        {
          status: 400,
        }
      );
    }

    const {
      fullName,
      registrationNumber,
      section,
      admissionYear,
      mobileNumber,
      password,
      programCode,
    } = parsedData.data;

    // Check registration number separately
    const existingRegistration =
      await prisma.user.findUnique({
        where: {
          registrationNumber,
        },
        select: {
          id: true,
        },
      });

    if (existingRegistration) {
      return NextResponse.json(
        {
          success: false,
          message:
            "An account with this registration number already exists.",
          field: "registrationNumber",
        },
        {
          status: 409,
        }
      );
    }

    // Check mobile number separately
    const existingMobile =
      await prisma.user.findUnique({
        where: {
          mobileNumber,
        },
        select: {
          id: true,
        },
      });

    if (existingMobile) {
      return NextResponse.json(
        {
          success: false,
          message:
            "An account with this mobile number already exists.",
          field: "mobileNumber",
        },
        {
          status: 409,
        }
      );
    }

    // Securely hash password
    const passwordHash = await argon2.hash(password);

    // Create new user
    const user = await prisma.user.create({
      data: {
        fullName,
        registrationNumber,
        section,
        admissionYear,
        mobileNumber,
        passwordHash,
        programCode,
      },
      select: {
        id: true,
        fullName: true,
        registrationNumber: true,
        section: true,
        admissionYear: true,
        createdAt: true,
      },
    });

    // Success response
    return NextResponse.json(
      {
        success: true,
        message:
          "Account created successfully! Redirecting to login...",
        user,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error("Signup error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Something went wrong while creating your account. Please try again.",
      },
      {
        status: 500,
      }
    );
  }
}