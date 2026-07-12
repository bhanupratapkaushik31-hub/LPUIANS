import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export async function POST(request: Request) {
  try {
    // Get session cookie
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    // User not logged in
    if (!sessionToken) {
      return NextResponse.redirect(
        new URL("/login", request.url)
      );
    }

    // Verify session
    const session = await verifySessionToken(sessionToken);

    if (!session) {
      return NextResponse.redirect(
        new URL("/login", request.url)
      );
    }

    // Get logged-in user's role
    const user = await prisma.user.findUnique({
      where: {
        id: session.userId,
      },
      select: {
        role: true,
      },
    });

    // Only ADMIN can add subjects
    if (!user || user.role !== "ADMIN") {
      return NextResponse.redirect(
        new URL("/dashboard", request.url)
      );
    }

    // Read form data
    const formData = await request.formData();

    const code = formData
      .get("code")
      ?.toString()
      .trim()
      .toUpperCase();

    const name = formData
      .get("name")
      ?.toString()
      .trim();

    const semesterId = formData
      .get("semesterId")
      ?.toString()
      .trim();

    const description = formData
      .get("description")
      ?.toString()
      .trim();

    // Validate required fields
    if (!code || !name || !semesterId) {
      return NextResponse.json(
        {
          error: "Subject code, name and semester are required.",
        },
        {
          status: 400,
        }
      );
    }

    // Check whether selected semester exists
    const semester = await prisma.semester.findUnique({
      where: {
        id: semesterId,
      },
    });

    if (!semester) {
      return NextResponse.json(
        {
          error: "Selected semester does not exist.",
        },
        {
          status: 400,
        }
      );
    }

    // Check duplicate subject code
    const existingSubject = await prisma.subject.findUnique({
      where: {
        code,
      },
    });

    if (existingSubject) {
      return NextResponse.json(
        {
          error: "A subject with this code already exists.",
        },
        {
          status: 409,
        }
      );
    }

    // Create new subject
    await prisma.subject.create({
      data: {
        code,
        name,
        semesterId,
        description: description || null,
      },
    });

    // Redirect back to Manage Subjects page
    return NextResponse.redirect(
      new URL("/admin/subjects", request.url),
      303
    );
  } catch (error) {
    console.error("Add subject error:", error);

    return NextResponse.json(
      {
        error: "Something went wrong while adding the subject.",
      },
      {
        status: 500,
      }
    );
  }
}