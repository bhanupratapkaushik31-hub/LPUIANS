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
  // PARALLEL BATCH: FETCH USER, PROGRESS, ROADMAPS, PROJECTS, TESTS & ANNOUNCEMENTS
  // -----------------------------------

  const [
    user,
    completedTopicProgress,
    completedNoteProgress,
    attemptedMcqProgress,
    completedPyqProgress,
    announcements,
    toolProgress,
    savedRoadmaps,
    generatedRoadmaps,
    mockResults,
    projectProgress,
    opportunities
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

    prisma.toolProgress 
      ? prisma.toolProgress.findMany({
          where: { userId: session.userId },
          include: { tool: true }
        }) 
      : Promise.resolve([]),

    prisma.roadmapBookmark 
      ? prisma.roadmapBookmark.findMany({
          where: { userId: session.userId },
          include: { roadmap: { include: { stages: { include: { items: true } } } } }
        }) 
      : Promise.resolve([]),

    prisma.userGeneratedRoadmap 
      ? prisma.userGeneratedRoadmap.findMany({
          where: { userId: session.userId },
          orderBy: { createdAt: "desc" },
          take: 1
        }) 
      : Promise.resolve([]),

    prisma.mockTestResult 
      ? prisma.mockTestResult.findMany({
          where: { userId: session.userId },
          orderBy: { createdAt: "desc" },
          take: 2,
          include: { subject: { select: { code: true, name: true } } }
        }) 
      : Promise.resolve([]),

    prisma.projectProgress 
      ? prisma.projectProgress.findMany({
          where: { userId: session.userId },
          include: { project: true }
        }) 
      : Promise.resolve([]),

    prisma.opportunity 
      ? prisma.opportunity.findMany({
          where: { published: true },
          orderBy: { deadline: "asc" },
          take: 3
        }) 
      : Promise.resolve([])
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

  // Find users all completed items count to compute standard roadmaps progress later
  const completedRoadmapItemProgress = prisma.userRoadmapProgress
    ? await prisma.userRoadmapProgress.findMany({
        where: { userId: session.userId, completed: true },
        select: { itemId: true }
      })
    : [];
  const completedRoadmapItemIds = completedRoadmapItemProgress.map((p: any) => p.itemId);

  const serializedRoadmaps = savedRoadmaps.map((rb) => {
    const allItems = rb.roadmap.stages.flatMap((stage) => stage.items);
    const totalCount = allItems.length;
    const completedCount = allItems.filter((item) => completedRoadmapItemIds.includes(item.id)).length;
    const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return {
      id: rb.roadmap.id,
      slug: rb.roadmap.slug,
      title: rb.roadmap.title,
      description: rb.roadmap.description,
      difficulty: rb.roadmap.difficulty,
      duration: rb.roadmap.duration,
      progressPercent
    };
  });

  const serializedGenerated = generatedRoadmaps.map((g) => ({
    id: g.id,
    title: g.title,
    careerGoal: g.careerGoal,
    createdAt: g.createdAt.toISOString()
  }));

  const serializedMockResults = mockResults.map((mr) => ({
    id: mr.id,
    score: mr.score,
    totalQuestions: mr.totalQuestions,
    correctCount: mr.correctCount,
    accuracy: mr.accuracy,
    createdAt: mr.createdAt.toISOString(),
    subject: mr.subject
  }));

  const serializedProjectProgress = projectProgress.map((pp) => ({
    id: pp.id,
    status: pp.status,
    project: pp.project
  }));

  const serializedOpportunities = opportunities.map((o) => ({
    id: o.id,
    title: o.title,
    organization: o.organization,
    category: o.category,
    deadline: o.deadline.toISOString()
  }));

  return (
    <div className="min-h-screen text-white bg-slate-950">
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
          toolProgress={toolProgress}
          savedRoadmaps={serializedRoadmaps}
          generatedRoadmaps={serializedGenerated}
          mockResults={serializedMockResults}
          projectProgress={serializedProjectProgress}
          opportunities={serializedOpportunities}
        />
      </main>
    </div>
  );
}