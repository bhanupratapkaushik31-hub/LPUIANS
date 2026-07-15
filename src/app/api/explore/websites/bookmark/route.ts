import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const session = await verifySessionToken(sessionToken);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { websiteId, bookmarked } = await req.json();

    if (!websiteId) {
      return NextResponse.json({ error: "Missing websiteId" }, { status: 400 });
    }

    if (bookmarked) {
      await prisma.websiteBookmark.upsert({
        where: {
          userId_websiteId: {
            userId: session.userId,
            websiteId: websiteId
          }
        },
        update: {},
        create: {
          userId: session.userId,
          websiteId: websiteId
        }
      });
    } else {
      await prisma.websiteBookmark.deleteMany({
        where: {
          userId: session.userId,
          websiteId: websiteId
        }
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Website bookmark API error:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}
