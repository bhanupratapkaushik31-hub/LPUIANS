import { prisma } from "@/lib/prisma";

// Continuation mapping: Language Elective 1 (Sem 2) -> Language Elective 2 (Sem 3)
export const LANGUAGE_CONTINUATION_MAP: Record<string, string> = {
  FRN601: "FRN602",
  GER601: "GER602",
  JAP601: "JAP602",
  SPA601: "SPA602",
  PEL121: "PEL132",
  PEL125: "PEL134",
  PEL130: "PEL136",
};

// Complementary mapping: Core Electives (Sem 1 <-> Sem 2)
export const CORE_ELECTIVE_1_COMPLEMENTS: Record<string, string> = {
  ECE249: "MEC136",
  MEC136: "ECE249",
};

export const CORE_ELECTIVE_2_COMPLEMENTS: Record<string, string> = {
  CHE110: "PHY110",
  PHY110: "CHE110",
};

/**
 * No-op helper kept for backward compatibility with route imports.
 * All resolved subjects are now computed dynamically in memory.
 */
export async function resolveUserElectives(userId: string, programCode: string) {
  // No-op
}

/**
 * Returns the final personalized list of subjects for a given user, program, and semester.
 */
export async function getPersonalizedSubjects(
  userId: string,
  programCode: string,
  semesterNumber: number
) {
  // Fetch all independent data in parallel to avoid database waterfalls
  const [semesterSubjects, userSelections, semesters, coreSubjects] = await Promise.all([
    prisma.subject.findMany({
      where: { semester: { number: semesterNumber } },
      include: {
        programSubjects: true,
        units: {
          orderBy: { number: "asc" },
          include: {
            topics: {
              orderBy: [
                { order: "asc" },
                { createdAt: "asc" },
              ],
              select: { id: true, title: true, order: true },
            },
            notes: {
              orderBy: [
                { order: "asc" },
                { createdAt: "asc" },
              ],
              select: { id: true, title: true, order: true },
            },
            mcqs: {
              orderBy: { createdAt: "asc" },
              select: { id: true },
            },
            pyqs: {
              orderBy: [
                { year: "desc" },
                { createdAt: "desc" },
              ],
              select: { id: true, title: true },
            },
          },
        },
      },
    }),
    prisma.userElectiveSelection.findMany({
      where: { userId },
      include: {
        basket: {
          include: { semester: true },
        },
        subject: {
          include: {
            programSubjects: true,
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
    }),
    prisma.semester.findMany({
      where: { number: { in: [1, 2, 3, 4] } },
    }),
    prisma.subject.findMany({
      where: { code: { in: ["ECE249", "MEC136", "CHE110", "PHY110", "ECE279", "FRN602", "GER602", "JAP602", "SPA602", "PEL132", "PEL134", "PEL136"] } },
      include: {
        programSubjects: true,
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
    })
  ]);

  const semesterIdByNum = new Map(semesters.map((s) => [s.number, s.id]));

  const findSelection = (code: string, semNum: number) => {
    const semId = semesterIdByNum.get(semNum);
    return userSelections.find((s) => s.basket.code === code && s.basket.semesterId === semId);
  };

  const ce1_sem1_selection = findSelection("CORE_ELECTIVE_1", 1);
  const ce2_sem1_selection = findSelection("CORE_ELECTIVE_2", 1);

  const getCoreSubject = (code: string) => coreSubjects.find((s) => s.code === code);

  // 3. Get fixed/compulsory subjects for this program and semester
  const resolved = semesterSubjects.filter((sub) =>
    sub.programSubjects.some(
      (ps) => ps.programCode === programCode && ps.type === "COMPULSORY"
    )
  );

  // 4. Add manual selections for this semester
  const manualSelectedInSemester = userSelections
    .filter((s) => s.basket.semester.number === semesterNumber)
    .map((s) => s.subject);
  resolved.push(...manualSelectedInSemester);

  // 5. Apply paired complementary core electives logic for Semester 2
  if (semesterNumber === 2) {
    if (ce1_sem1_selection) {
      const complementCode = CORE_ELECTIVE_1_COMPLEMENTS[ce1_sem1_selection.subject.code];
      const sub = getCoreSubject(complementCode);
      if (sub) resolved.push(sub);
    }
    if (ce2_sem1_selection) {
      const complementCode = CORE_ELECTIVE_2_COMPLEMENTS[ce2_sem1_selection.subject.code];
      const sub = getCoreSubject(complementCode);
      if (sub) resolved.push(sub);
    }
  }

  // 6. Apply linked/follower rule for ECE279 (always with ECE249)
  const isEce249InSem1 = ce1_sem1_selection?.subject.code === "ECE249";
  const isEce249InSem2 = ce1_sem1_selection?.subject.code === "MEC136"; // MEC136 complement in Sem 2 is ECE249

  if (semesterNumber === 1 && isEce249InSem1) {
    const ece279 = getCoreSubject("ECE279");
    if (ece279) resolved.push(ece279);
  } else if (semesterNumber === 2 && isEce249InSem2) {
    const ece279 = getCoreSubject("ECE279");
    if (ece279) resolved.push(ece279);
  }

  // 7. Apply Language Elective 2 (Semester 3) continuation in memory
  if (semesterNumber === 3) {
    const manualLang2Sel = findSelection("LANGUAGE_ELECTIVE_2", 3);
    if (!manualLang2Sel) {
      const sem2LangSel = findSelection("LANGUAGE_ELECTIVE_1", 2);
      if (sem2LangSel) {
        const contCode = LANGUAGE_CONTINUATION_MAP[sem2LangSel.subject.code];
        if (contCode) {
          const contSubject = getCoreSubject(contCode);
          if (contSubject) resolved.push(contSubject);
        }
      }
    }
  }

  // Deduplicate resolved subjects list
  const uniqueResolvedMap = new Map<string, (typeof semesterSubjects)[number]>();
  for (const sub of resolved) {
    if (sub) {
      uniqueResolvedMap.set(sub.code, sub);
    }
  }

  return Array.from(uniqueResolvedMap.values());
}

/**
 * Returns all semesters (1-4) with their personalized subjects list for dashboard statistics.
 * This is fully optimized with parallel database fetches and resolves everything in memory.
 */
export async function getPersonalizedSemesters(userId: string, programCode: string) {
  // Fetch all data for semesters 1-4, selections, and helpers in parallel
  const [semesters, userSelections, semesterSubjects, coreSubjects] = await Promise.all([
    prisma.semester.findMany({
      where: { number: { in: [1, 2, 3, 4] } },
      orderBy: { number: "asc" },
    }),
    prisma.userElectiveSelection.findMany({
      where: { userId },
      include: {
        basket: {
          include: { semester: true },
        },
        subject: {
          include: {
            programSubjects: true,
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
    }),
    prisma.subject.findMany({
      where: { semester: { number: { in: [1, 2, 3, 4] } } },
      include: {
        programSubjects: true,
        units: {
          orderBy: { number: "asc" },
          include: {
            topics: {
              orderBy: [
                { order: "asc" },
                { createdAt: "asc" },
              ],
              select: { id: true, title: true, order: true },
            },
            notes: {
              orderBy: [
                { order: "asc" },
                { createdAt: "asc" },
              ],
              select: { id: true, title: true, order: true },
            },
            mcqs: {
              orderBy: { createdAt: "asc" },
              select: { id: true },
            },
            pyqs: {
              orderBy: [
                { year: "desc" },
                { createdAt: "desc" },
              ],
              select: { id: true, title: true },
            },
          },
        },
      },
    }),
    prisma.subject.findMany({
      where: { code: { in: ["ECE249", "MEC136", "CHE110", "PHY110", "ECE279", "FRN602", "GER602", "JAP602", "SPA602", "PEL132", "PEL134", "PEL136"] } },
      include: {
        programSubjects: true,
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
    })
  ]);

  const semesterIdByNum = new Map(semesters.map((s) => [s.number, s.id]));

  const findSelection = (code: string, semNum: number) => {
    const semId = semesterIdByNum.get(semNum);
    return userSelections.find((s) => s.basket.code === code && s.basket.semesterId === semId);
  };

  const ce1_sem1_selection = findSelection("CORE_ELECTIVE_1", 1);
  const ce2_sem1_selection = findSelection("CORE_ELECTIVE_2", 1);

  const getCoreSubject = (code: string) => coreSubjects.find((s) => s.code === code);

  const isEce249InSem1 = ce1_sem1_selection?.subject.code === "ECE249";
  const isEce249InSem2 = ce1_sem1_selection?.subject.code === "MEC136"; // MEC136 complement in Sem 2 is ECE249

  return semesters.map((sem) => {
    const semesterNumber = sem.number;

    // Filter compulsory subjects for this program and semester in memory
    const resolved = semesterSubjects.filter((sub) =>
      sub.semesterId === sem.id &&
      sub.programSubjects.some(
        (ps) => ps.programCode === programCode && ps.type === "COMPULSORY"
      )
    );

    // Add manual selections for this semester in memory
    const manualSelectedInSemester = userSelections
      .filter((s) => s.basket.semester.number === semesterNumber)
      .map((s) => s.subject);
    resolved.push(...manualSelectedInSemester);

    // Apply paired complementary core electives logic for Semester 2 in memory
    if (semesterNumber === 2) {
      if (ce1_sem1_selection) {
        const complementCode = CORE_ELECTIVE_1_COMPLEMENTS[ce1_sem1_selection.subject.code];
        const sub = getCoreSubject(complementCode);
        if (sub) resolved.push(sub);
      }
      if (ce2_sem1_selection) {
        const complementCode = CORE_ELECTIVE_2_COMPLEMENTS[ce2_sem1_selection.subject.code];
        const sub = getCoreSubject(complementCode);
        if (sub) resolved.push(sub);
      }
    }

    // Apply linked/follower rule for ECE279 (always with ECE249) in memory
    if (semesterNumber === 1 && isEce249InSem1) {
      const ece279 = getCoreSubject("ECE279");
      if (ece279) resolved.push(ece279);
    } else if (semesterNumber === 2 && isEce249InSem2) {
      const ece279 = getCoreSubject("ECE279");
      if (ece279) resolved.push(ece279);
    }

    // Apply Language Elective 2 (Semester 3) continuation in memory
    if (semesterNumber === 3) {
      const manualLang2Sel = findSelection("LANGUAGE_ELECTIVE_2", 3);
      if (!manualLang2Sel) {
        const sem2LangSel = findSelection("LANGUAGE_ELECTIVE_1", 2);
        if (sem2LangSel) {
          const contCode = LANGUAGE_CONTINUATION_MAP[sem2LangSel.subject.code];
          if (contCode) {
            const contSubject = getCoreSubject(contCode);
            if (contSubject) resolved.push(contSubject);
          }
        }
      }
    }

    // Deduplicate resolved subjects list
    const uniqueResolvedMap = new Map<string, typeof semesterSubjects[number]>();
    for (const sub of resolved) {
      if (sub) {
        uniqueResolvedMap.set(sub.code, sub);
      }
    }

    return {
      id: sem.id,
      number: sem.number,
      title: sem.title,
      subjects: Array.from(uniqueResolvedMap.values()),
    };
  });
}

/**
 * Returns the list of pending/unresolved elective baskets for a given user, program, and semester.
 * Automatically filters out auto-resolved selections and already taken subjects (cross-semester duplicates).
 */
export async function getUnresolvedBaskets(
  userId: string,
  programCode: string,
  semesterNumber: number
) {
  // Fetch elective baskets, student selections, semesters, and helper subject in parallel
  const [baskets, userSelections, semesters, ece279Subject] = await Promise.all([
    prisma.electiveBasket.findMany({
      where: { programCode, semester: { number: semesterNumber } },
      include: {
        options: {
          include: {
            subject: true,
          },
        },
      },
    }),
    prisma.userElectiveSelection.findMany({
      where: { userId },
      include: {
        basket: {
          include: { semester: true },
        },
        subject: true,
      },
    }),
    prisma.semester.findMany({
      where: { number: { in: [1, 2, 3, 4] } },
    }),
    prisma.subject.findUnique({ where: { code: "ECE279" } })
  ]);

  const selectedBasketIds = new Set(userSelections.map((s) => s.basketId));
  const semesterIdByNum = new Map(semesters.map((s) => [s.number, s.id]));

  const findSelection = (code: string, semNum: number) => {
    const semId = semesterIdByNum.get(semNum);
    return userSelections.find((s) => s.basket.code === code && s.basket.semesterId === semId);
  };

  const unresolved = [];

  for (const b of baskets) {
    // Already manually selected
    if (selectedBasketIds.has(b.id)) {
      continue;
    }

    // Derived complementary core electives in Semester 2 (no-op/ignore)
    if (
      semesterNumber === 2 &&
      (b.code === "CORE_ELECTIVE_1" ||
        b.code === "CORE_ELECTIVE_2" ||
        b.code === "CORE_ELECTIVE_3")
    ) {
      continue;
    }

    // Linked/follower ECE279 basket in Semester 1 (no-op/ignore)
    if (semesterNumber === 1 && b.code === "CORE_ELECTIVE_3") {
      continue;
    }

    // Derived Language Elective 2 in Semester 3
    if (semesterNumber === 3 && b.code === "LANGUAGE_ELECTIVE_2") {
      const sem2LangSel = findSelection("LANGUAGE_ELECTIVE_1", 2);
      if (sem2LangSel) {
        continue; // automatically derived from Language Elective 1, skip
      }
    }

    unresolved.push(b);
  }

  // Exclude already taken subjects to enforce cross-semester duplication rule
  const allSelectedSubjectIds = new Set(userSelections.map((s) => s.subjectId));

  // Add ECE279 follower if ECE249 was resolved
  const ce1_sem1_selection = findSelection("CORE_ELECTIVE_1", 1);
  if (ce1_sem1_selection?.subject.code === "ECE249" && ece279Subject) {
    allSelectedSubjectIds.add(ece279Subject.id);
  }

  for (const b of unresolved) {
    b.options = b.options.filter((opt) => !allSelectedSubjectIds.has(opt.subjectId));
  }

  return unresolved;
}

