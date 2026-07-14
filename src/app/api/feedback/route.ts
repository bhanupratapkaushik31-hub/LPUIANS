import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { message, category, rating } = body;

    // Validation
    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json({ error: "Feedback message is required." }, { status: 400 });
    }
    if (!category || typeof category !== "string" || !category.trim()) {
      return NextResponse.json({ error: "Feedback category is required." }, { status: 400 });
    }
    const rateNum = Number(rating);
    if (isNaN(rateNum) || rateNum < 1 || rateNum > 5) {
      return NextResponse.json({ error: "A valid rating between 1 and 5 is required." }, { status: 400 });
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
      console.warn("Could not retrieve session in feedback submission:", e);
    }

    // Create database entry
    const feedback = await prisma.feedback.create({
      data: {
        message: message.trim(),
        category: category.trim(),
        rating: rateNum,
        userId,
      },
    });

    return NextResponse.json({ success: true, feedback }, { status: 201 });
  } catch (error) {
    console.error("POST feedback API error:", error);
    return NextResponse.json({ error: "Failed to submit feedback." }, { status: 500 });
  }
}
