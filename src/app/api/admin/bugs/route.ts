import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

async function checkAdmin() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;
  if (!sessionToken) {
    return { error: "Unauthorized", status: 401 };
  }
  const session = await verifySessionToken(sessionToken);
  if (!session || session.role !== "ADMIN") {
    return { error: "Forbidden", status: 403 };
  }
  return { session };
}

export async function GET() {
  try {
    const adminCheck = await checkAdmin();
    if (adminCheck.error) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status });
    }

    const bugReports = await prisma.bugReport.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: {
          select: {
            fullName: true,
            registrationNumber: true,
          },
        },
      },
    });

    return NextResponse.json({ bugReports });
  } catch (error) {
    console.error("GET admin bugs error:", error);
    return NextResponse.json({ error: "Failed to fetch bug reports." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const adminCheck = await checkAdmin();
    if (adminCheck.error) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status });
    }

    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ error: "ID and status are required." }, { status: 400 });
    }

    const updated = await prisma.bugReport.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({ success: true, bugReport: updated });
  } catch (error) {
    console.error("PATCH admin bugs error:", error);
    return NextResponse.json({ error: "Failed to update bug report status." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const adminCheck = await checkAdmin();
    if (adminCheck.error) {
      return NextResponse.json({ error: adminCheck.error }, { status: adminCheck.status });
    }

    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: "ID is required." }, { status: 400 });
    }

    await prisma.bugReport.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE admin bugs error:", error);
    return NextResponse.json({ error: "Failed to delete bug report." }, { status: 500 });
  }
}
