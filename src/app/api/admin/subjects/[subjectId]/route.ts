import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

type RouteContext = {
  params: Promise<{
    subjectId: string;
  }>;
};

// Helper function to check admin authentication
async function getAdminUser() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    return null;
  }

  const session = await verifySessionToken(sessionToken);

  if (!session) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      id: true,
      role: true,
    },
  });

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  return user;
}

// UPDATE SUBJECT
export async function POST(
  request: Request,
  context: RouteContext
) {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        {
          error: "Unauthorized or forbidden.",
        },
        {
          status: 403,
        }
      );
    }

    const { subjectId } = await context.params;

    const existingSubject = await prisma.subject.findUnique({
      where: {
        id: subjectId,
      },
    });

    if (!existingSubject) {
      return NextResponse.json(
        {
          error: "Subject not found.",
        },
        {
          status: 404,
        }
      );
    }

    const formData = await request.formData();

    const name = String(formData.get("name") ?? "").trim();

    const code = String(formData.get("code") ?? "")
      .trim()
      .toUpperCase();

    const semesterId = String(
      formData.get("semesterId") ?? ""
    ).trim();

    const description = String(
      formData.get("description") ?? ""
    ).trim();

    if (!name || !code || !semesterId) {
      return NextResponse.json(
        {
          error:
            "Subject name, subject code and semester are required.",
        },
        {
          status: 400,
        }
      );
    }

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
        {
          error: "Selected semester does not exist.",
        },
        {
          status: 400,
        }
      );
    }

    const duplicateSubject = await prisma.subject.findUnique({
      where: {
        code,
      },
      select: {
        id: true,
      },
    });

    if (
      duplicateSubject &&
      duplicateSubject.id !== existingSubject.id
    ) {
      return NextResponse.json(
        {
          error: `A subject with code ${code} already exists.`,
        },
        {
          status: 409,
        }
      );
    }

    const compulsoryProgramsStr = String(formData.get("compulsoryPrograms") ?? "[]");
    let compulsoryPrograms: string[] = [];
    try {
      compulsoryPrograms = JSON.parse(compulsoryProgramsStr);
    } catch (e) {
      compulsoryPrograms = [];
    }

    await prisma.$transaction([
      prisma.programSubject.deleteMany({
        where: {
          subjectId,
          type: "COMPULSORY",
        },
      }),
      prisma.subject.update({
        where: {
          id: subjectId,
        },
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
      }),
    ]);

    return NextResponse.redirect(
      new URL("/admin/subjects", request.url),
      303
    );
  } catch (error) {
    console.error("Update subject error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while updating the subject.",
      },
      {
        status: 500,
      }
    );
  }
}

// DELETE SUBJECT
export async function DELETE(
  request: Request,
  context: RouteContext
) {
  try {
    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        {
          error: "Unauthorized or forbidden.",
        },
        {
          status: 403,
        }
      );
    }

    const { subjectId } = await context.params;

    const subject = await prisma.subject.findUnique({
      where: {
        id: subjectId,
      },
      select: {
        id: true,
      },
    });

    if (!subject) {
      return NextResponse.json(
        {
          error: "Subject not found.",
        },
        {
          status: 404,
        }
      );
    }

    await prisma.subject.delete({
      where: {
        id: subjectId,
      },
    });

    return NextResponse.json({
      message: "Subject deleted successfully.",
    });
  } catch (error) {
    console.error("Delete subject error:", error);

    return NextResponse.json(
      {
        error:
          "Something went wrong while deleting the subject.",
      },
      {
        status: 500,
      }
    );
  }
}