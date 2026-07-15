import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

// CREATE NEW SUBJECT
export async function POST(request: Request) {
  try {
    // Get session cookie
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

    // Check admin role
    const currentUser = await prisma.user.findUnique({
      where: {
        id: session.userId,
      },
      select: {
        role: true,
      },
    });

    if (!currentUser || currentUser.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden." },
        { status: 403 }
      );
    }

    // Get form data
    const formData = await request.formData();

    const name = String(
      formData.get("name") ?? ""
    ).trim();

    const code = String(
      formData.get("code") ?? ""
    )
      .trim()
      .toUpperCase();

    const semesterId = String(
      formData.get("semesterId") ?? ""
    ).trim();

    const description = String(
      formData.get("description") ?? ""
    ).trim();

    // Validate required fields
    if (!name || !code || !semesterId) {
      return NextResponse.json(
        {
          error:
            "Subject name, subject code and semester are required.",
        },
        { status: 400 }
      );
    }

    // Check if semester exists
    const semester = await prisma.semester.findUnique({
      where: {
        id: semesterId,
      },
      select: {
        id: true,
      },
    });

    if (!semester) {
      return NextResponse.json(
        { error: "Selected semester does not exist." },
        { status: 400 }
      );
    }

    // Check duplicate subject code
    const existingSubject = await prisma.subject.findUnique({
      where: {
        code,
      },
      select: {
        id: true,
      },
    });

    if (existingSubject) {
      return NextResponse.json(
        {
          error: `A subject with code ${code} already exists.`,
        },
        { status: 409 }
      );
    }

    const compulsoryProgramsStr = String(formData.get("compulsoryPrograms") ?? "[]");
    let compulsoryPrograms: string[] = [];
    try {
      compulsoryPrograms = JSON.parse(compulsoryProgramsStr);
    } catch (e) {
      compulsoryPrograms = [];
    }

    // Create subject
    await prisma.subject.create({
      data: {
        name,
        code,
        semesterId,
        description: description || null,
        programSubjects: {
          create: compulsoryPrograms.map((programCode) => ({
            programCode,
            type: "COMPULSORY",
          })),
        },
      },
    });

    // Redirect to Manage Subjects
    return NextResponse.redirect(
      new URL("/admin/subjects", request.url),
      303
    );
  } catch (error) {
    console.error("Create subject error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while creating the subject.",
      },
      { status: 500 }
    );
  }
}