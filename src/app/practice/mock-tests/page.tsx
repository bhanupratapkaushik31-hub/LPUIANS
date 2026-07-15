import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import StudentNavbar from "@/components/StudentNavbar";
import MockTestClient from "./MockTestClient";

export default async function MockTestsPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);
  if (!session) {
    redirect("/login");
  }

  // Fetch subjects and past mock tests results
  const [subjects, pastResults] = await Promise.all([
    prisma.subject.findMany({
      orderBy: { code: "asc" },
      include: {
        units: { select: { id: true, title: true } }
      }
    }),
    prisma.mockTestResult.findMany({
      where: { userId: session.userId },
      include: {
        subject: { select: { name: true, code: true } }
      },
      orderBy: { createdAt: "desc" }
    })
  ]);

  return (
    <div className="min-h-screen text-theme-fg">
      <StudentNavbar />

      <main className="px-6 py-10 sm:py-12">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="border-b border-theme-border pb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-theme-accent">Exam Prep Center</p>
            <h1 className="mt-2 text-4xl font-black">Mock Test Center</h1>
            <p className="mt-2 text-xs text-theme-muted leading-relaxed">
              Synthesize and attempt timed mock exams for your semesters. Track your accuracy, analyze duration times, and target weaknesses.
            </p>
          </div>

          {/* Interactive Mock Test client dashboard */}
          <MockTestClient subjects={subjects} initialResults={pastResults} />
        </div>
      </main>
    </div>
  );
}
