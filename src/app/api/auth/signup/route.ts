import { NextResponse } from "next/server";
import argon2 from "argon2";

import { prisma } from "@/lib/prisma";
import { signupSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const parsedData = signupSchema.safeParse({
      ...body,
      admissionYear: Number(body.admissionYear),
    });

    if (!parsedData.success) {
      return NextResponse.json(
        {
          message:
            parsedData.error.issues[0]?.message ||
            "Invalid form data",
        },
        { status: 400 }
      );
    }

    const {
      fullName,
      registrationNumber,
      section,
      admissionYear,
      mobileNumber,
      password,
    } = parsedData.data;

    const normalizedRegistrationNumber =
      registrationNumber.toUpperCase();

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          {
            registrationNumber:
              normalizedRegistrationNumber,
          },
          {
            mobileNumber,
          },
        ],
      },
      select: {
        registrationNumber: true,
        mobileNumber: true,
      },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          message:
            "An account with these details already exists.",
        },
        { status: 409 }
      );
    }

    const passwordHash = await argon2.hash(password);

    await prisma.user.create({
      data: {
        fullName,
        registrationNumber:
          normalizedRegistrationNumber,
        section: section.toUpperCase(),
        admissionYear,
        mobileNumber,
        passwordHash,
      },
    });

    return NextResponse.json(
      {
        message: "Account created successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);

    return NextResponse.json(
      {
        message:
          "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}