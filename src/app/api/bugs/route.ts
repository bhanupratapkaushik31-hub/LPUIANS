import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, description, category, pagePath, stepsToReproduce } = body;

    // Validation
    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json({ error: "Bug title is required." }, { status: 400 });
    }
    if (!description || typeof description !== "string" || !description.trim()) {
      return NextResponse.json({ error: "Bug description is required." }, { status: 400 });
    }
    if (!category || typeof category !== "string" || !category.trim()) {
      return NextResponse.json({ error: "Category is required." }, { status: 400 });
    }
    if (!pagePath || typeof pagePath !== "string" || !pagePath.trim()) {
      return NextResponse.json({ error: "Page path is required." }, { status: 400 });
    }

    // Try to get authenticated user session if available
    let userId: string | null = null;
    try {
      const cookieStore = await cookies();
      const sessionToken = cookieStore.get("session")?.value;
      if (sessionToken) {
        const session = await verifySessionToken(sessionToken);
        if (session) {
          userId = session.userId;
        }
      }
    } catch (e) {
      console.warn("Could not retrieve session in bug submission:", e);
    }

    // Create database entry
    const bugReport = await prisma.bugReport.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        pagePath: pagePath.trim(),
        stepsToReproduce: stepsToReproduce ? stepsToReproduce.trim() : null,
        status: "New",
        userId,
      },
    });

    return NextResponse.json({ success: true, bugReport }, { status: 201 });
  } catch (error) {
    console.error("POST bugs API error:", error);
    return NextResponse.json({ error: "Failed to submit bug report." }, { status: 500 });
  }
}
