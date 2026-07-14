import { prisma } from "./prisma";

// Configured achievement milestones
export const ACHIEVEMENTS = {
  FIRST_TOPIC: {
    id: "FIRST_TOPIC",
    title: "Topic Pioneer",
    description: "Completed your first learning topic.",
    icon: "🚀",
    bonusXP: 50,
  },
  FIRST_UNIT: {
    id: "FIRST_UNIT",
    title: "Unit Conqueror",
    description: "Completed all learning topics in any academic unit.",
    icon: "🏆",
    bonusXP: 100,
  },
  MCQ_STARTER: {
    id: "MCQ_STARTER",
    title: "Quiz Explorer",
    description: "Completed your first MCQ practice question.",
    icon: "⚡",
    bonusXP: 50,
  },
  MCQ_EXPERT: {
    id: "MCQ_EXPERT",
    title: "Trivia Master",
    description: "Successfully solved 5 MCQs correctly.",
    icon: "🧠",
    bonusXP: 150,
  },
  PYQ_EXPLORER: {
    id: "PYQ_EXPLORER",
    title: "Exam Strategist",
    description: "Reviewed and completed your first Previous Year Question paper.",
    icon: "📝",
    bonusXP: 50,
  },
  STREAK_3: {
    id: "STREAK_3",
    title: "Consistent Learner",
    description: "Maintained a 3-day daily learning streak.",
    icon: "🔥",
    bonusXP: 75,
  },
  STREAK_7: {
    id: "STREAK_7",
    title: "Unstoppable",
    description: "Maintained a 7-day daily learning streak.",
    icon: "👑",
    bonusXP: 150,
  },
} as const;

export type AchievementId = keyof typeof ACHIEVEMENTS;

// Calculates current local date string in Asia/Kolkata (IST) timezone
export function getLocalDateString(): string {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value;
  const m = parts.find((p) => p.type === "month")?.value;
  const d = parts.find((p) => p.type === "day")?.value;
  return `${y}-${m}-${d}`;
}

// Calculates yesterday's local date string based on today's YYYY-MM-DD
export function getYesterdayDateString(todayStr: string): string {
  const [y, m, d] = todayStr.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() - 1);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Updates user XP and study streak, then checks for newly unlocked achievements.
 * Executed atomically in a database transaction.
 */
export async function trackGamificationProgress(
  userId: string,
  xpEarned: number
): Promise<{
  newXP: number;
  newStreak: number;
  unlockedAchievements: typeof ACHIEVEMENTS[keyof typeof ACHIEVEMENTS][];
}> {
  return await prisma.$transaction(async (tx) => {
    // 1. Get user details
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: {
        xpPoints: true,
        streakCount: true,
        lastActiveDate: true,
      },
    });

    if (!user) {
      throw new Error("User not found for gamification tracking.");
    }

    const todayStr = getLocalDateString();
    const yesterdayStr = getYesterdayDateString(todayStr);

    let updatedStreak = user.streakCount;
    let streakChanged = false;

    // Determine streak updates
    if (!user.lastActiveDate) {
      updatedStreak = 1;
      streakChanged = true;
    } else if (user.lastActiveDate === yesterdayStr) {
      updatedStreak += 1;
      streakChanged = true;
    } else if (user.lastActiveDate !== todayStr) {
      updatedStreak = 1;
      streakChanged = true;
    }

    // Accumulate basic action XP
    let totalXpEarned = xpEarned;

    // Fetch achievements already unlocked by this user
    const existingAchievements = await tx.userAchievement.findMany({
      where: { userId },
      select: { achievementId: true },
    });
    const unlockedIds = new Set(existingAchievements.map((a) => a.achievementId));

    const newlyUnlocked: typeof ACHIEVEMENTS[keyof typeof ACHIEVEMENTS][] = [];

    // Auxiliary check functions
    const isFirstTopic = async () => {
      const count = await tx.topicProgress.count({
        where: { userId, completed: true },
      });
      return count >= 1;
    };

    const isFirstUnit = async () => {
      // Find all units
      const units = await tx.unit.findMany({
        select: {
          id: true,
          topics: { select: { id: true } },
        },
      });

      for (const unit of units) {
        if (unit.topics.length === 0) continue;
        const topicIds = unit.topics.map((t) => t.id);
        const completedCount = await tx.topicProgress.count({
          where: {
            userId,
            topicId: { in: topicIds },
            completed: true,
          },
        });
        if (completedCount === topicIds.length) {
          return true;
        }
      }
      return false;
    };

    const isFirstMcq = async () => {
      const count = await tx.mCQProgress.count({
        where: { userId, attempted: true },
      });
      return count >= 1;
    };

    const isMcqExpert = async () => {
      const count = await tx.mCQProgress.count({
        where: { userId, attempted: true, isCorrect: true },
      });
      return count >= 5;
    };

    const isFirstPyq = async () => {
      const count = await tx.pYQProgress.count({
        where: { userId, completed: true },
      });
      return count >= 1;
    };

    // Helper to evaluate and save unlocked badge
    const checkAndUnlock = async (
      id: AchievementId,
      conditionFn: () => Promise<boolean>
    ) => {
      if (!unlockedIds.has(id)) {
        if (await conditionFn()) {
          const badge = ACHIEVEMENTS[id];
          newlyUnlocked.push(badge);
          totalXpEarned += badge.bonusXP;

          await tx.userAchievement.create({
            data: {
              userId,
              achievementId: id,
            },
          });
        }
      }
    };

    // 2. Evaluate all achievements
    await checkAndUnlock("FIRST_TOPIC", isFirstTopic);
    await checkAndUnlock("FIRST_UNIT", isFirstUnit);
    await checkAndUnlock("MCQ_STARTER", isFirstMcq);
    await checkAndUnlock("MCQ_EXPERT", isMcqExpert);
    await checkAndUnlock("PYQ_EXPLORER", isFirstPyq);

    // Streak achievement triggers
    if (streakChanged || updatedStreak >= 3) {
      const isStreak3 = async () => updatedStreak >= 3;
      await checkAndUnlock("STREAK_3", isStreak3);
    }
    if (streakChanged || updatedStreak >= 7) {
      const isStreak7 = async () => updatedStreak >= 7;
      await checkAndUnlock("STREAK_7", isStreak7);
    }

    // 3. Save user updates
    const finalXP = user.xpPoints + totalXpEarned;

    await tx.user.update({
      where: { id: userId },
      data: {
        xpPoints: finalXP,
        streakCount: updatedStreak,
        lastActiveDate: todayStr,
      },
    });

    return {
      newXP: finalXP,
      newStreak: updatedStreak,
      unlockedAchievements: newlyUnlocked,
    };
  });
}
