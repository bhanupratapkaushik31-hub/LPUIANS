import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import SubjectForm from "../SubjectForm";

export default async function NewSubjectPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);

  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      role: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const semesters = await prisma.semester.findMany({
    where: {
      number: {
        in: [1, 2, 3, 4],
      },
    },
    orderBy: {
      number: "asc",
    },
    select: {
      id: true,
      number: true,
      title: true,
    },
  });

  return (
    <main className="min-h-screen bg-[#f9fafb] px-6 py-12 text-[#0a1b33]">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/admin/subjects"
          className="text-sm font-semibold text-blue-600 transition hover:text-blue-500"
        >
          ← Back to Manage Subjects
        </Link>

        <div className="mt-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            LPUIANS Administration
          </p>

          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#0a1b33]">
            Add New Subject
          </h1>

          <p className="mt-3 text-slate-500 text-sm leading-relaxed">
            Add a new subject to Semester 1, 2, 3 or 4.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <SubjectForm semesters={semesters} />
        </div>
      </div>
    </main>
  );
}