import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import pg from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const pool = new pg.Pool({
  connectionString,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  console.log("🌱 Seeding database...");

  // =========================
  // 1. PROGRAMS
  // =========================
  const programP132 = await prisma.program.upsert({
    where: { code: "P132" },
    update: { name: "B.Tech. (Computer Science and Engineering)" },
    create: {
      code: "P132",
      name: "B.Tech. (Computer Science and Engineering)",
    },
  });

  const programP132NNP = await prisma.program.upsert({
    where: { code: "P132-NNP" },
    update: { name: "B.Tech. (CSE - AI and ML)" },
    create: {
      code: "P132-NNP",
      name: "B.Tech. (CSE - AI and ML)",
    },
  });

  // =========================
  // 2. SEMESTERS
  // =========================
  const semester1 = await prisma.semester.upsert({
    where: { number: 1 },
    update: { title: "Semester 1" },
    create: { number: 1, title: "Semester 1" },
  });

  const semester2 = await prisma.semester.upsert({
    where: { number: 2 },
    update: { title: "Semester 2" },
    create: { number: 2, title: "Semester 2" },
  });

  const semester3 = await prisma.semester.upsert({
    where: { number: 3 },
    update: { title: "Semester 3" },
    create: { number: 3, title: "Semester 3" },
  });

  const semester4 = await prisma.semester.upsert({
    where: { number: 4 },
    update: { title: "Semester 4" },
    create: { number: 4, title: "Semester 4" },
  });

  // =========================
  // 3. SUBJECTS definitions
  // =========================
  const allSubjects = [
    // Semester 1 Subjects
    { code: "CSE111", name: "Orientation to Computing-I", semesterId: semester1.id, description: "Introduction to computing and computer science." },
    { code: "CSE326", name: "Internet Programming Laboratory", semesterId: semester1.id, description: "Practical introduction to internet and web programming." },
    { code: "INT108", name: "Python Programming", semesterId: semester1.id, description: "Fundamentals of programming using Python." },
    { code: "MTH165", name: "Mathematics for Engineers", semesterId: semester1.id, description: "Fundamental mathematics for engineering students." },
    { code: "ECE249", name: "Basic Electrical and Electronics Engineering", semesterId: semester1.id, description: "Fundamentals of electrical and electronics engineering." },
    { code: "CHE110", name: "Environmental Studies", semesterId: semester1.id, description: "Introduction to environmental studies and sustainability." },
    { code: "ECE279", name: "Basic Electrical and Electronics Engineering Laboratory", semesterId: semester1.id, description: "Practical laboratory for electrical and electronics engineering." },

    // Semester 2 Subjects
    { code: "CSE101", name: "Computer Programming", semesterId: semester2.id, description: "Fundamentals of computer programming." },
    { code: "CSE121", name: "Orientation to Computing-II", semesterId: semester2.id, description: "Advanced orientation to computing concepts." },
    { code: "CSE320", name: "Software Engineering", semesterId: semester2.id, description: "Software development processes and engineering principles." },
    { code: "INT306", name: "Database Management Systems", semesterId: semester2.id, description: "Fundamentals of databases, SQL and database management systems." },
    { code: "MTH166", name: "Differential Equations and Vector Calculus", semesterId: semester2.id, description: "Differential equations and vector calculus for engineering." },
    { code: "MEC136", name: "Engineering Drawing with AutoCAD", semesterId: semester2.id, description: "Engineering drawing and design using AutoCAD." },
    { code: "PHY110", name: "Engineering Physics", semesterId: semester2.id, description: "Fundamental concepts of engineering physics." },
    { code: "FRN601", name: "French Language Skills I", semesterId: semester2.id, description: "Introduction to French language skills I." },
    { code: "GER601", name: "German Language Skills I", semesterId: semester2.id, description: "Introduction to German language skills I." },
    { code: "JAP601", name: "Japanese Language Skills I", semesterId: semester2.id, description: "Introduction to Japanese language skills I." },
    { code: "PEL121", name: "Communication Skills-I", semesterId: semester2.id, description: "Communication skills development I." },
    { code: "PEL125", name: "Upper Intermediate Communication Skills-I", semesterId: semester2.id, description: "Upper intermediate communication skills I." },
    { code: "PEL130", name: "Advanced Communication Skills-I", semesterId: semester2.id, description: "Advanced communication skills I." },
    { code: "SPA601", name: "Spanish Language Skills I", semesterId: semester2.id, description: "Introduction to Spanish language skills I." },

    // Semester 3 Subjects
    { code: "GER602", name: "German Language Skills II", semesterId: semester3.id, description: "Continuation of German language skills." },
    { code: "CSE202", name: "Object Oriented Programming", semesterId: semester3.id, description: "Object-oriented programming concepts and implementation." },
    { code: "CSE205", name: "Data Structures and Algorithms", semesterId: semester3.id, description: "Fundamental data structures and algorithmic techniques." },
    { code: "CSE306", name: "Computer Networks", semesterId: semester3.id, description: "Fundamentals of computer networks and communication." },
    { code: "CSE423", name: "Virtualization and Cloud Computing", semesterId: semester3.id, description: "Introduction to virtualization and cloud computing." },
    { code: "GEN231", name: "Community Development Project", semesterId: semester3.id, description: "Community-focused development project." },
    { code: "INT335", name: "Design Thinking", semesterId: semester3.id, description: "Problem solving and innovation using design thinking." },
    { code: "MTH401", name: "Discrete Mathematics", semesterId: semester3.id, description: "Discrete mathematical concepts for computer science." },
    { code: "CSE276", name: "Artificial Intelligence Foundations", semesterId: semester3.id, description: "Introduction to core artificial intelligence paradigms." },
    { code: "FRN602", name: "French Language Skills II", semesterId: semester3.id, description: "French Language Skills II." },
    { code: "JAP602", name: "Japanese Language Skills II", semesterId: semester3.id, description: "Japanese Language Skills II." },
    { code: "PEL132", name: "Communication Skills-II", semesterId: semester3.id, description: "Communication Skills-II." },
    { code: "PEL134", name: "Upper Intermediate Communication Skills-II", semesterId: semester3.id, description: "Upper Intermediate Communication Skills-II." },
    { code: "PEL136", name: "Advanced Communication Skills-II", semesterId: semester3.id, description: "Advanced Communication Skills-II." },
    { code: "SPA602", name: "Spanish Language Skills II", semesterId: semester3.id, description: "Spanish Language Skills II." },

    // Semester 4 Subjects
    { code: "PEA305", name: "Analytical Skills-I", semesterId: semester4.id, description: "Development of analytical and aptitude skills I." },
    { code: "PEA307", name: "Advanced Analytical Skills-I", semesterId: semester4.id, description: "Advanced development of analytical and aptitude skills I." },
    { code: "CSE211", name: "Computer Organization and Design", semesterId: semester4.id, description: "Fundamentals of computer architecture and organization." },
    { code: "CSE310", name: "Programming in Java", semesterId: semester4.id, description: "Programming and application development using Java." },
    { code: "CSE316", name: "Operating Systems", semesterId: semester4.id, description: "Fundamental concepts and principles of operating systems." },
    { code: "CSE325", name: "Operating Systems Laboratory", semesterId: semester4.id, description: "Practical implementation of operating system concepts." },
    { code: "INT428", name: "Artificial Intelligence Essentials", semesterId: semester4.id, description: "Fundamental concepts and applications of artificial intelligence." },
    { code: "MTH302", name: "Probability and Statistics", semesterId: semester4.id, description: "Probability and statistical methods for engineering." },
    { code: "CSE275", name: "Optimization Techniques for Machine Learning", semesterId: semester4.id, description: "Mathematical optimization algorithms for machine learning." },
    { code: "INT255", name: "Mathematics Behind Machine Learning", semesterId: semester4.id, description: "Linear algebra, calculus and statistics for ML." },
  ];

  const dbSubjectsMap = new Map<string, string>(); // Code -> DB ID

  for (const sub of allSubjects) {
    const createdSub = await prisma.subject.upsert({
      where: { code: sub.code },
      update: {
        name: sub.name,
        description: sub.description,
        semesterId: sub.semesterId,
      },
      create: {
        code: sub.code,
        name: sub.name,
        description: sub.description,
        semesterId: sub.semesterId,
      },
    });
    dbSubjectsMap.set(sub.code, createdSub.id);
  }

  console.log("✅ All subjects upserted.");

  // ===================================
  // 4. CLEAN OLD RELATIONS (Safe new tables)
  // ===================================
  await prisma.programSubject.deleteMany();
  await prisma.electiveBasketOption.deleteMany();
  await prisma.userElectiveSelection.deleteMany();
  await prisma.electiveBasket.deleteMany();

  console.log("🧹 Cleaned new mapping tables.");

  // ===================================
  // 5. CURRICULUM MAPS (Compulsory Subjects)
  // ===================================
  const p132CompulsoryCodes = [
    // Sem 1
    "CSE111", "CSE326", "INT108", "MTH165",
    // Sem 2
    "CSE101", "CSE121", "CSE320", "INT306", "MTH166",
    // Sem 3
    "CSE202", "CSE205", "CSE306", "CSE423", "GEN231", "INT335", "MTH401",
    // Sem 4
    "CSE211", "CSE310", "CSE316", "CSE325", "INT428", "MTH302",
  ];

  const p132NNPCompulsoryCodes = [
    // Sem 1
    "CSE111", "CSE326", "INT108", "MTH165",
    // Sem 2
    "CSE101", "CSE121", "CSE320", "INT306", "MTH166",
    // Sem 3
    "CSE202", "CSE205", "CSE276", "CSE306", "GEN231", "INT335", "MTH401",
    // Sem 4
    "CSE211", "CSE275", "CSE310", "CSE316", "CSE325", "INT255", "MTH302",
  ];

  // Map P132 Compulsory
  for (const code of p132CompulsoryCodes) {
    const subjectId = dbSubjectsMap.get(code);
    if (subjectId) {
      await prisma.programSubject.create({
        data: {
          programCode: "P132",
          subjectId,
          type: "COMPULSORY",
        },
      });
    }
  }

  // Map P132-NNP Compulsory
  for (const code of p132NNPCompulsoryCodes) {
    const subjectId = dbSubjectsMap.get(code);
    if (subjectId) {
      await prisma.programSubject.create({
        data: {
          programCode: "P132-NNP",
          subjectId,
          type: "COMPULSORY",
        },
      });
    }
  }

  console.log("✅ Compulsory subjects mapped.");

  // ===================================
  // 6. ELECTIVE BASKETS
  // ===================================

  // Function helper to create a basket and its options
  async function seedBasket(
    programCode: string,
    semesterId: string,
    code: string,
    name: string,
    subjectCodes: string[]
  ) {
    const basket = await prisma.electiveBasket.create({
      data: {
        programCode,
        semesterId,
        code,
        name,
      },
    });

    for (const subCode of subjectCodes) {
      const subjectId = dbSubjectsMap.get(subCode);
      if (subjectId) {
        await prisma.electiveBasketOption.create({
          data: {
            basketId: basket.id,
            subjectId,
          },
        });
      }
    }
  }

  const coreElective1Codes = ["ECE249", "MEC136"];
  const coreElective2Codes = ["CHE110", "PHY110"];
  const coreElective3Codes = ["ECE279"];
  const languageElective1Codes = ["FRN601", "GER601", "JAP601", "PEL121", "PEL125", "PEL130", "SPA601"];
  const languageElective2Codes = ["FRN602", "GER602", "JAP602", "PEL132", "PEL134", "PEL136", "SPA602"];
  const aptitudeElective1Codes = ["PEA305", "PEA307"];

  // Seed Baskets for both programs
  const programs = ["P132", "P132-NNP"];

  for (const progCode of programs) {
    // Semester 1 Baskets
    await seedBasket(progCode, semester1.id, "CORE_ELECTIVE_1", "Core Elective 1", coreElective1Codes);
    await seedBasket(progCode, semester1.id, "CORE_ELECTIVE_2", "Core Elective 2", coreElective2Codes);
    await seedBasket(progCode, semester1.id, "CORE_ELECTIVE_3", "Core Elective 3", coreElective3Codes);

    // Semester 2 Baskets
    await seedBasket(progCode, semester2.id, "CORE_ELECTIVE_1", "Core Elective 1", coreElective1Codes);
    await seedBasket(progCode, semester2.id, "CORE_ELECTIVE_2", "Core Elective 2", coreElective2Codes);
    await seedBasket(progCode, semester2.id, "CORE_ELECTIVE_3", "Core Elective 3", coreElective3Codes);
    await seedBasket(progCode, semester2.id, "LANGUAGE_ELECTIVE_1", "Language Elective 1", languageElective1Codes);

    // Semester 3 Baskets
    await seedBasket(progCode, semester3.id, "LANGUAGE_ELECTIVE_2", "Language Elective 2", languageElective2Codes);

    // Semester 4 Baskets
    await seedBasket(progCode, semester4.id, "APTITUDE_ELECTIVE_1", "Aptitude Elective 1", aptitudeElective1Codes);
  }

  console.log("✅ Elective baskets and options created successfully!");
  console.log("🌱 Database seeding complete!");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });