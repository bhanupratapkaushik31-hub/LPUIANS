import { createSessionToken } from "@/lib/session";
import { NextResponse } from "next/server";
import argon2 from "argon2";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const registrationNumber = body.registrationNumber?.trim();
    const password = body.password;

    if (!registrationNumber || !password) {
      return NextResponse.json(
        { error: "Registration number and password are required." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        registrationNumber,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid registration number or password." },
        { status: 401 }
      );
    }

    const isPasswordValid = await argon2.verify(
      user.passwordHash,
      password
    );

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid registration number or password." },
        { status: 401 }
      );
    }

    const sessionToken = await createSessionToken({
  userId: user.id,
  registrationNumber: user.registrationNumber,
});

const response = NextResponse.json(
  {
    message: "Login successful!",
    user: {
      id: user.id,
      fullName: user.fullName,
      registrationNumber: user.registrationNumber,
      section: user.section,
      admissionYear: user.admissionYear,
    },
  },
  { status: 200 }
);

response.cookies.set("session", sessionToken, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
});

return response;
  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}