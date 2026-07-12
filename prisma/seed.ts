import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({
  connectionString,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  // =========================
  // SEMESTER 1
  // =========================

  const semester1 = await prisma.semester.upsert({
    where: {
      number: 1,
    },
    update: {
      title: "Semester 1",
    },
    create: {
      number: 1,
      title: "Semester 1",
    },
  });

  const semester1Subjects = [
    {
      code: "CSE111",
      name: "Orientation to Computing-I",
      description: "Introduction to computing and computer science.",
    },
    {
      code: "CSE326",
      name: "Internet Programming Laboratory",
      description: "Practical introduction to internet and web programming.",
    },
    {
      code: "INT108",
      name: "Python Programming",
      description: "Fundamentals of programming using Python.",
    },
    {
      code: "MTH165",
      name: "Mathematics for Engineers",
      description: "Fundamental mathematics for engineering students.",
    },
    {
      code: "ECE249",
      name: "Basic Electrical and Electronics Engineering",
      description: "Fundamentals of electrical and electronics engineering.",
    },
    {
      code: "CHE110",
      name: "Environmental Studies",
      description: "Introduction to environmental studies and sustainability.",
    },
    {
      code: "ECE279",
      name: "Basic Electrical and Electronics Engineering Laboratory",
      description: "Practical laboratory for electrical and electronics engineering.",
    },
  ];

  for (const subject of semester1Subjects) {
    await prisma.subject.upsert({
      where: {
        code: subject.code,
      },
      update: {
        name: subject.name,
        description: subject.description,
        semesterId: semester1.id,
      },
      create: {
        ...subject,
        semesterId: semester1.id,
      },
    });
  }

  // =========================
  // SEMESTER 2
  // =========================

  const semester2 = await prisma.semester.upsert({
    where: {
      number: 2,
    },
    update: {
      title: "Semester 2",
    },
    create: {
      number: 2,
      title: "Semester 2",
    },
  });

  const semester2Subjects = [
    {
      code: "CSE101",
      name: "Computer Programming",
      description: "Fundamentals of computer programming.",
    },
    {
      code: "CSE121",
      name: "Orientation to Computing-II",
      description: "Advanced orientation to computing concepts.",
    },
    {
      code: "CSE320",
      name: "Software Engineering",
      description: "Software development processes and engineering principles.",
    },
    {
      code: "INT306",
      name: "Database Management Systems",
      description: "Fundamentals of databases, SQL and database management systems.",
    },
    {
      code: "MTH166",
      name: "Differential Equations and Vector Calculus",
      description: "Differential equations and vector calculus for engineering.",
    },
    {
      code: "MEC136",
      name: "Engineering Drawing with AutoCAD",
      description: "Engineering drawing and design using AutoCAD.",
    },
    {
      code: "PHY110",
      name: "Engineering Physics",
      description: "Fundamental concepts of engineering physics.",
    },
    {
      code: "GER601",
      name: "German Language Skills I",
      description: "Introduction to German language skills.",
    },
  ];

  for (const subject of semester2Subjects) {
    await prisma.subject.upsert({
      where: {
        code: subject.code,
      },
      update: {
        name: subject.name,
        description: subject.description,
        semesterId: semester2.id,
      },
      create: {
        ...subject,
        semesterId: semester2.id,
      },
    });
  }

  // =========================
  // SEMESTER 3
  // =========================

  const semester3 = await prisma.semester.upsert({
    where: {
      number: 3,
    },
    update: {
      title: "Semester 3",
    },
    create: {
      number: 3,
      title: "Semester 3",
    },
  });

  const semester3Subjects = [
    {
      code: "GER602",
      name: "German Language Skills II",
      description: "Continuation of German language skills.",
    },
    {
      code: "CSE202",
      name: "Object Oriented Programming",
      description: "Object-oriented programming concepts and implementation.",
    },
    {
      code: "CSE205",
      name: "Data Structures and Algorithms",
      description: "Fundamental data structures and algorithmic techniques.",
    },
    {
      code: "CSE306",
      name: "Computer Networks",
      description: "Fundamentals of computer networks and communication.",
    },
    {
      code: "CSE423",
      name: "Virtualization and Cloud Computing",
      description: "Introduction to virtualization and cloud computing.",
    },
    {
      code: "GEN231",
      name: "Community Development Project",
      description: "Community-focused development project.",
    },
    {
      code: "INT335",
      name: "Design Thinking",
      description: "Problem solving and innovation using design thinking.",
    },
    {
      code: "MTH401",
      name: "Discrete Mathematics",
      description: "Discrete mathematical concepts for computer science.",
    },
  ];

  for (const subject of semester3Subjects) {
    await prisma.subject.upsert({
      where: {
        code: subject.code,
      },
      update: {
        name: subject.name,
        description: subject.description,
        semesterId: semester3.id,
      },
      create: {
        ...subject,
        semesterId: semester3.id,
      },
    });
  }

  // =========================
  // SEMESTER 4
  // =========================

  const semester4 = await prisma.semester.upsert({
    where: {
      number: 4,
    },
    update: {
      title: "Semester 4",
    },
    create: {
      number: 4,
      title: "Semester 4",
    },
  });

  const semester4Subjects = [
    {
      code: "PEA305",
      name: "Analytical Skills-I",
      description: "Development of analytical and aptitude skills.",
    },
    {
      code: "CSE211",
      name: "Computer Organization and Design",
      description: "Fundamentals of computer architecture and organization.",
    },
    {
      code: "CSE310",
      name: "Programming in Java",
      description: "Programming and application development using Java.",
    },
    {
      code: "CSE316",
      name: "Operating Systems",
      description: "Fundamental concepts and principles of operating systems.",
    },
    {
      code: "CSE325",
      name: "Operating Systems Laboratory",
      description: "Practical implementation of operating system concepts.",
    },
    {
      code: "INT428",
      name: "Artificial Intelligence Essentials",
      description: "Fundamental concepts and applications of artificial intelligence.",
    },
    {
      code: "MTH302",
      name: "Probability and Statistics",
      description: "Probability and statistical methods for engineering.",
    },
  ];

  for (const subject of semester4Subjects) {
    await prisma.subject.upsert({
      where: {
        code: subject.code,
      },
      update: {
        name: subject.name,
        description: subject.description,
        semesterId: semester4.id,
      },
      create: {
        ...subject,
        semesterId: semester4.id,
      },
    });
  }

  console.log("✅ Semester 1, 2, 3 and 4 subjects added successfully!");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });