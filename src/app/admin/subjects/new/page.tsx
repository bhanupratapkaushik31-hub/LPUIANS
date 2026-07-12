import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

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
  });

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/admin/subjects"
          className="text-sm font-medium text-blue-400 hover:text-blue-300"
        >
          ← Back to Manage Subjects
        </Link>

        <div className="mt-8">
          <p className="text-sm font-semibold text-blue-400">
            LPUIANS Administration
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Add New Subject
          </h1>

          <p className="mt-3 text-slate-400">
            Add a new subject to Semester 1, 2, 3 or 4.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-8">
          <form
            action="/api/admin/subjects"
            method="POST"
            className="space-y-6"
          >
            {/* Subject Code */}
            <div>
              <label
                htmlFor="code"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Subject Code
              </label>

              <input
                id="code"
                name="code"
                type="text"
                required
                placeholder="e.g. CSE205"
                className="w-full rounded-lg border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
              />
            </div>

            {/* Subject Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Subject Name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                required
                placeholder="e.g. Data Structures and Algorithms"
                className="w-full rounded-lg border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
              />
            </div>

            {/* Semester */}
            <div>
              <label
                htmlFor="semesterId"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Semester
              </label>

              <select
                id="semesterId"
                name="semesterId"
                required
                className="w-full rounded-lg border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-blue-500"
              >
                <option value="">
                  Select Semester
                </option>

                {semesters.map((semester) => (
                  <option
                    key={semester.id}
                    value={semester.id}
                  >
                    {semester.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Description
              </label>

              <textarea
                id="description"
                name="description"
                rows={4}
                placeholder="Enter a short description of the subject"
                className="w-full resize-none rounded-lg border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500"
            >
              Add Subject
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}