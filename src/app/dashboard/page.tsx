import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import DashboardClientContent from "./DashboardClientContent";
import { getPersonalizedSemesters } from "@/lib/curriculumResolver";

export default async function DashboardPage() {
  // -----------------------------------
  // AUTHENTICATION
  // -----------------------------------

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);

  if (!session) {
    redirect("/login");
  }

  // -----------------------------------
  // PARALLEL BATCH: FETCH USER, PROGRESS, AND ANNOUNCEMENTS
  // -----------------------------------

  const [
    user,
    completedTopicProgress,
    completedNoteProgress,
    attemptedMcqProgress,
    completedPyqProgress,
    announcements,
  ] = await Promise.all([
    prisma.user.findUnique({
      where: {
        id: session.userId,
      },
      select: {
        fullName: true,
        registrationNumber: true,
        section: true,
        admissionYear: true,
        role: true,
        xpPoints: true,
        streakCount: true,
        lastActiveDate: true,
        programCode: true,
        achievements: {
          select: {
            achievementId: true,
          },
        },
      },
    }),

    prisma.topicProgress.findMany({
      where: {
        userId: session.userId,
        completed: true,
      },
      select: {
        topicId: true,
      },
    }),

    prisma.noteProgress.findMany({
      where: {
        userId: session.userId,
        completed: true,
      },
      select: {
        noteId: true,
      },
    }),

    prisma.mCQProgress.findMany({
      where: {
        userId: session.userId,
        attempted: true,
      },
      select: {
        mcqId: true,
      },
    }),

    prisma.pYQProgress.findMany({
      where: {
        userId: session.userId,
        completed: true,
      },
      select: {
        pyqId: true,
      },
    }),

    prisma.announcement.findMany({
      take: 3,
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  if (!user) {
    redirect("/");
  }

  if (!user.programCode && user.role !== "ADMIN") {
    redirect("/onboarding");
  }

  // -----------------------------------
  // STEP 2: RESOLVE PERSONALIZED SEMESTERS
  // -----------------------------------
  const programCode = user.programCode || "";
  const semesters = user.role === "ADMIN"
    ? await prisma.semester.findMany({
        where: { number: { in: [1, 2, 3, 4] } },
        orderBy: { number: "asc" },
        include: {
          subjects: {
            orderBy: { code: "asc" },
            include: {
              units: {
                orderBy: { number: "asc" },
                include: {
                  topics: { select: { id: true, title: true, order: true } },
                  notes: { select: { id: true, title: true, order: true } },
                  mcqs: { select: { id: true } },
                  pyqs: { select: { id: true, title: true } },
                },
              },
            },
          },
        },
      })
    : await getPersonalizedSemesters(session.userId, programCode);

  // -----------------------------------
  // TOTAL SUBJECTS & PROGRESS MAPPING
  // -----------------------------------

  const totalSubjects = semesters.reduce(
    (total, semester) => total + semester.subjects.length,
    0
  );

  const completedTopicIds = new Set(
    completedTopicProgress.map((progress) => progress.topicId)
  );

  const completedNoteIds = new Set(
    completedNoteProgress.map((progress) => progress.noteId)
  );

  const attemptedMcqIds = new Set(
    attemptedMcqProgress.map((progress) => progress.mcqId)
  );

  const completedPyqIds = new Set(
    completedPyqProgress.map((progress) => progress.pyqId)
  );

  const serializedAnnouncements = announcements.map((item) => ({
    id: item.id,
    title: item.title,
    content: item.content,
    createdAt: item.createdAt.toISOString(),
  }));

  return (
    <div className="min-h-screen text-white">
      {/* Student Navigation */}
      <StudentNavbar role={user.role} />

      {/* Dashboard Content */}
      <main className="px-6 py-10 sm:py-12">
        <DashboardClientContent
          user={user}
          semesters={semesters}
          totalSubjects={totalSubjects}
          initialTopicIds={Array.from(completedTopicIds)}
          initialNoteIds={Array.from(completedNoteIds)}
          initialMcqIds={Array.from(attemptedMcqIds)}
          initialPyqIds={Array.from(completedPyqIds)}
          announcements={serializedAnnouncements}
        />
      </main>
    </div>
  );
}