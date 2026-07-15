import React from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { verifySessionToken } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import ToolDetailClient from "./ToolDetailClient";

type ToolDetailPageProps = {
  params: Promise<{
    name: string;
  }>;
};

export default async function ToolDetailPage({ params }: ToolDetailPageProps) {
  const { name } = await params;
  const decodedName = decodeURIComponent(name).toLowerCase();

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);
  if (!session) {
    redirect("/login");
  }

  // Find tool by name (case-insensitive in Prisma)
  const tool = await prisma.toolGuide.findFirst({
    where: {
      name: {
        equals: decodedName,
        mode: "insensitive"
      },
      published: true
    }
  });

  if (!tool) {
    notFound();
  }

  // Get current user's progress/bookmark for this tool
  const progress = await prisma.toolProgress.findUnique({
    where: {
      userId_toolId: {
        userId: session.userId,
        toolId: tool.id
      }
    }
  });

  return (
    <ToolDetailClient 
      tool={tool} 
      initialStatus={progress?.status || "NOT_STARTED"}
      initialBookmarked={progress?.bookmarked || false}
    />
  );
}
