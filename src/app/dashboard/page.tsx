import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import DashboardClientContent from "./DashboardClientContent";

export default async function DashboardPage() {
  // -----------------------------------
  // AUTHENTICATION
  // -----------------------------------

  const cookieStore = await cookies();
  const sessionToken =
    cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session =
    await verifySessionToken(sessionToken);

  if (!session) {
    redirect("/login");
  }

  // -----------------------------------
  // GET USER
  // -----------------------------------

  const user = await prisma.user.findUnique({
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
      achievements: {
        select: {
          achievementId: true,
        },
      },
    },
  });

  if (!user) {
    redirect("/login");
  }

  // -----------------------------------
  // GET SEMESTERS + ALL RESOURCES
  // -----------------------------------

  const semesters =
    await prisma.semester.findMany({
      where: {
        number: {
          in: [1, 2, 3, 4],
        },
      },
      orderBy: {
        number: "asc",
      },
      include: {
        subjects: {
          orderBy: {
            code: "asc",
          },
          include: {
            units: {
              orderBy: {
                number: "asc",
              },
              include: {
                topics: {
                  orderBy: [
                    {
                      order: "asc",
                    },
                    {
                      createdAt: "asc",
                    },
                  ],
                  select: {
                    id: true,
                    title: true,
                    order: true,
                  },
                },

                notes: {
                  orderBy: [
                    {
                      order: "asc",
                    },
                    {
                      createdAt: "asc",
                    },
                  ],
                  select: {
                    id: true,
                    title: true,
                    order: true,
                  },
                },

                mcqs: {
                  orderBy: {
                    createdAt: "asc",
                  },
                  select: {
                    id: true,
                  },
                },

                pyqs: {
                  orderBy: [
                    {
                      year: "desc",
                    },
                    {
                      createdAt: "desc",
                    },
                  ],
                  select: {
                    id: true,
                    title: true,
                  },
                },
              },
            },
          },
        },
      },
    });

  // -----------------------------------
  // TOTAL SUBJECTS
  // -----------------------------------

  const totalSubjects = semesters.reduce(
    (total, semester) =>
      total + semester.subjects.length,
    0
  );

  // -----------------------------------
  // GET ALL RESOURCE IDs
  // -----------------------------------

  const allTopicIds = semesters.flatMap(
    (semester) =>
      semester.subjects.flatMap((subject) =>
        subject.units.flatMap((unit) =>
          unit.topics.map((topic) => topic.id)
        )
      )
  );

  const allNoteIds = semesters.flatMap(
    (semester) =>
      semester.subjects.flatMap((subject) =>
        subject.units.flatMap((unit) =>
          unit.notes.map((note) => note.id)
        )
      )
  );

  const allMcqIds = semesters.flatMap(
    (semester) =>
      semester.subjects.flatMap((subject) =>
        subject.units.flatMap((unit) =>
          unit.mcqs.map((mcq) => mcq.id)
        )
      )
  );

  const allPyqIds = semesters.flatMap(
    (semester) =>
      semester.subjects.flatMap((subject) =>
        subject.units.flatMap((unit) =>
          unit.pyqs.map((pyq) => pyq.id)
        )
      )
  );

  // -----------------------------------
  // GET USER PROGRESS
  // -----------------------------------

  const [
    completedTopicProgress,
    completedNoteProgress,
    attemptedMcqProgress,
    completedPyqProgress,
  ] = await Promise.all([
    allTopicIds.length > 0
      ? prisma.topicProgress.findMany({
          where: {
            userId: session.userId,
            completed: true,
            topicId: {
              in: allTopicIds,
            },
          },
          select: {
            topicId: true,
          },
        })
      : Promise.resolve([]),

    allNoteIds.length > 0
      ? prisma.noteProgress.findMany({
          where: {
            userId: session.userId,
            completed: true,
            noteId: {
              in: allNoteIds,
            },
          },
          select: {
            noteId: true,
          },
        })
      : Promise.resolve([]),

    allMcqIds.length > 0
      ? prisma.mCQProgress.findMany({
          where: {
            userId: session.userId,
            attempted: true,
            mcqId: {
              in: allMcqIds,
            },
          },
          select: {
            mcqId: true,
          },
        })
      : Promise.resolve([]),

    allPyqIds.length > 0
      ? prisma.pYQProgress.findMany({
          where: {
            userId: session.userId,
            completed: true,
            pyqId: {
              in: allPyqIds,
            },
          },
          select: {
            pyqId: true,
          },
        })
      : Promise.resolve([]),
  ]);

  // -----------------------------------
  // CREATE COMPLETED ID SETS
  // -----------------------------------

  const completedTopicIds = new Set(
    completedTopicProgress.map(
      (progress) => progress.topicId
    )
  );

  const completedNoteIds = new Set(
    completedNoteProgress.map(
      (progress) => progress.noteId
    )
  );

  const attemptedMcqIds = new Set(
    attemptedMcqProgress.map(
      (progress) => progress.mcqId
    )
  );

  const completedPyqIds = new Set(
    completedPyqProgress.map(
      (progress) => progress.pyqId
    )
  );

  // Fetch latest 3 announcements for the dashboard
  const announcements = await prisma.announcement.findMany({
    take: 3,
    orderBy: {
      createdAt: "desc",
    },
  });

  const serializedAnnouncements = announcements.map((item) => ({
    id: item.id,
    title: item.title,
    content: item.content,
    createdAt: item.createdAt.toISOString(),
  }));

  return (
    <div className="min-h-screen bg-[#f9fafb] text-[#0a1b33]">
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