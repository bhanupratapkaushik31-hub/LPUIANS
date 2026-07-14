import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import SubjectForm from "../../SubjectForm";

type EditSubjectPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditSubjectPage({
  params,
}: EditSubjectPageProps) {
  // Check session
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);

  if (!session) {
    redirect("/login");
  }

  // Check admin role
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

  // Get subject ID from URL
  const { id } = await params;

  // Get subject
  const subject = await prisma.subject.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      name: true,
      code: true,
      semesterId: true,
      description: true,
    },
  });

  if (!subject) {
    notFound();
  }

  // Get Semester 1 to Semester 4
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
      <div className="mx-auto max-w-3xl">
        {/* Back Button */}
        <Link
          href="/admin/subjects"
          className="text-sm font-semibold text-blue-600 transition hover:text-blue-500"
        >
          ← Back to Manage Subjects
        </Link>

        {/* Header */}
        <div className="mt-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            LPUIANS Administration
          </p>

          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#0a1b33]">
            Edit Subject
          </h1>

          <p className="mt-3 text-slate-500 text-sm leading-relaxed">
            Update the subject information below.
          </p>
        </div>

        {/* Edit Subject Form */}
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <SubjectForm semesters={semesters} initialSubject={subject} />
        </div>
      </div>
    </main>
  );
}