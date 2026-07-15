import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import { getPersonalizedSemesters } from "@/lib/curriculumResolver";
import AcademicsClientContent from "./AcademicsClientContent";

export const metadata = {
  title: "Academics | LPUIANS",
  description:
    "Browse the complete academic curriculum organized semester by semester. Find subjects, topics, notes, MCQs, and PYQs.",
};

export default async function AcademicsPage() {
  // ── AUTHENTICATION ──
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);
  if (!session) {
    redirect("/login");
  }

  // ── FETCH USER + PROGRAM ──
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      role: true,
      admissionYear: true,
      programCode: true,
      program: {
        select: { code: true, name: true },
      },
    },
  });

  if (!user) {
    redirect("/login");
  }

  // Fall back to generic "CSE101" program code if user hasn't selected a program
  const programCode = user.programCode ?? "CSE101";

  // ── FETCH SEMESTERS WITH PERSONALIZED SUBJECTS ──
  const rawSemesters = await getPersonalizedSemesters(session.userId, programCode);

  // Serialize to clean data for client component
  const semesters = rawSemesters.map((sem) => ({
    id: sem.id,
    number: sem.number,
    title: sem.title,
    subjects: sem.subjects.map((sub) => ({
      id: sub.id,
      code: sub.code,
      name: sub.name,
      unitCount: sub.units.length,
      topicCount: sub.units.reduce((acc, u) => acc + u.topics.length, 0),
      noteCount: sub.units.reduce((acc, u) => acc + u.notes.length, 0),
      mcqCount: sub.units.reduce((acc, u) => acc + u.mcqs.length, 0),
      pyqCount: sub.units.reduce((acc, u) => acc + u.pyqs.length, 0),
    })),
  }));

  return (
    <div className="min-h-screen text-white bg-slate-950">
      <StudentNavbar role={user.role} />
      <main className="px-6 py-10 sm:py-12">
        <AcademicsClientContent
          semesters={semesters}
          program={user.program ?? null}
          admissionYear={user.admissionYear}
        />
      </main>
    </div>
  );
}
