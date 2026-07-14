import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import StudentNavbar from "@/components/StudentNavbar";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import { ACHIEVEMENTS } from "@/lib/gamification";
import ProfileClientContent from "./ProfileClientContent";

export default async function ProfilePage() {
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
  // GET CURRENT USER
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
      mobileNumber: true,
      role: true,
      createdAt: true,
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
  // GET SEMESTER CONTENT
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
                  select: {
                    id: true,
                  },
                },
                notes: {
                  select: {
                    id: true,
                  },
                },
                mcqs: {
                  select: {
                    id: true,
                  },
                },
                pyqs: {
                  select: {
                    id: true,
                  },
                },
              },
            },
          },
        },
      },
    });

  // -----------------------------------
  // GET ALL RESOURCE IDS
  // -----------------------------------

  const allTopicIds =
    semesters.flatMap((semester) =>
      semester.subjects.flatMap((subject) =>
        subject.units.flatMap((unit) =>
          unit.topics.map((topic) => topic.id)
        )
      )
    );

  const allNoteIds =
    semesters.flatMap((semester) =>
      semester.subjects.flatMap((subject) =>
        subject.units.flatMap((unit) =>
          unit.notes.map((note) => note.id)
        )
      )
    );

  const allMcqIds =
    semesters.flatMap((semester) =>
      semester.subjects.flatMap((subject) =>
        subject.units.flatMap((unit) =>
          unit.mcqs.map((mcq) => mcq.id)
        )
      )
    );

  const allPyqIds =
    semesters.flatMap((semester) =>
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

  // -----------------------------------
  // OVERALL RESOURCE STATISTICS
  // -----------------------------------

  const totalTopics = allTopicIds.length;
  const totalNotes = allNoteIds.length;
  const totalMcqs = allMcqIds.length;
  const totalPyqs = allPyqIds.length;

  const completedTopics =
    completedTopicIds.size;

  const completedNotes =
    completedNoteIds.size;

  const completedMcqs =
    attemptedMcqIds.size;

  const completedPyqs =
    completedPyqIds.size;

  const totalResources =
    totalTopics +
    totalNotes +
    totalMcqs +
    totalPyqs;

  const completedResources =
    completedTopics +
    completedNotes +
    completedMcqs +
    completedPyqs;

  const remainingResources = Math.max(
    totalResources - completedResources,
    0
  );

  const overallProgress =
    totalResources > 0
      ? Math.round(
          (completedResources /
            totalResources) *
            100
        )
      : 0;

  const isOverallComplete =
    totalResources > 0 &&
    overallProgress === 100;



  const memberSince =
    user.createdAt.toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );

  const unlockedAchievements = new Set(
    user.achievements.map((progress) => progress.achievementId)
  );

  return (
    <div className="min-h-screen bg-[#f9fafb] text-[#0a1b33]">
      {/* Student Navigation */}
      <StudentNavbar role={user.role} />

      {/* Main Content */}
      <main className="px-6 py-10 sm:py-12">
        <ProfileClientContent
          user={user}
          semesters={semesters}
          completedResources={completedResources}
          totalResources={totalResources}
          remainingResources={remainingResources}
          overallProgress={overallProgress}
          isOverallComplete={isOverallComplete}
          memberSince={memberSince}
          completedTopics={completedTopics}
          totalTopics={totalTopics}
          completedNotes={completedNotes}
          totalNotes={totalNotes}
          completedMcqs={completedMcqs}
          totalMcqs={totalMcqs}
          completedPyqs={completedPyqs}
          totalPyqs={totalPyqs}
          unlockedAchievements={unlockedAchievements}
          achievementsList={ACHIEVEMENTS}
        />
      </main>
    </div>
  );
}