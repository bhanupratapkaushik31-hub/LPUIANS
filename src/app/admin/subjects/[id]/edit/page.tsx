import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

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
  });

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-3xl">
        {/* Back Button */}
        <Link
          href="/admin/subjects"
          className="text-sm font-medium text-blue-400 hover:text-blue-300"
        >
          ← Back to Manage Subjects
        </Link>

        {/* Header */}
        <div className="mt-8">
          <p className="text-sm font-semibold text-blue-400">
            LPUIANS Administration
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Edit Subject
          </h1>

          <p className="mt-3 text-slate-400">
            Update the subject information below.
          </p>
        </div>

        {/* Edit Subject Form */}
        <form
          action={`/api/admin/subjects/${subject.id}`}
          method="POST"
          className="mt-10 space-y-6 rounded-2xl border border-white/10 bg-white/5 p-8"
        >
          {/* Subject Name */}
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-semibold text-slate-300"
            >
              Subject Name
            </label>

            <input
              id="name"
              name="name"
              type="text"
              required
              defaultValue={subject.name}
              className="w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* Subject Code */}
          <div>
            <label
              htmlFor="code"
              className="mb-2 block text-sm font-semibold text-slate-300"
            >
              Subject Code
            </label>

            <input
              id="code"
              name="code"
              type="text"
              required
              defaultValue={subject.code}
              className="w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 uppercase text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* Semester */}
          <div>
            <label
              htmlFor="semesterId"
              className="mb-2 block text-sm font-semibold text-slate-300"
            >
              Semester
            </label>

            <select
              id="semesterId"
              name="semesterId"
              required
              defaultValue={subject.semesterId}
              className="w-full rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-blue-500"
            >
              {semesters.map((semester) => (
                <option
                  key={semester.id}
                  value={semester.id}
                >
                  Semester {semester.number} — {semester.title}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-semibold text-slate-300"
            >
              Description
            </label>

            <textarea
              id="description"
              name="description"
              rows={5}
              defaultValue={subject.description ?? ""}
              placeholder="Enter subject description (optional)"
              className="w-full resize-none rounded-lg border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500"
            >
              Save Changes
            </button>

            <Link
              href="/admin/subjects"
              className="rounded-lg border border-white/10 bg-white/5 px-6 py-3 text-center font-semibold text-white transition hover:bg-white/10"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}