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
      programSubjects: {
        select: {
          programCode: true,
        },
      },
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
    <main className="min-h-screen px-6 py-12 text-white">
      <div className="mx-auto max-w-3xl">
        {/* Back Button */}
        <Link
          href="/admin/subjects"
          className="text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300 flex items-center gap-1.5"
        >
          ← Back to Manage Subjects
        </Link>

        {/* Header */}
        <div className="mt-8">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
            LPUIANS Administration
          </p>

          <h1 className="mt-2 text-4xl font-black text-white">
            Edit Subject
          </h1>

          <p className="mt-3 text-slate-400 text-sm leading-relaxed">
            Update the subject information below.
          </p>
        </div>

        {/* Edit Subject Form */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#0B1220]/60 p-8 shadow-2xl backdrop-blur-xl">
          <SubjectForm semesters={semesters} initialSubject={subject} />
        </div>
      </div>
    </main>
  );
}