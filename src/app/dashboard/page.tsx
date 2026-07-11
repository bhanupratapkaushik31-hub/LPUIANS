import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/LogoutButton";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export default async function DashboardPage() {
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
      fullName: true,
      registrationNumber: true,
      section: true,
      admissionYear: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">

        {/* Dashboard Header */}
        <div className="mb-10 flex items-start justify-between gap-6">
          <div>
            <p className="text-sm font-medium text-blue-400">
              LPUIANS Dashboard
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Welcome, {user.fullName} 👋
            </h1>

            <p className="mt-3 text-slate-400">
              Continue your learning journey.
            </p>
          </div>

          <LogoutButton />
        </div>

        {/* User Information */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Registration Number
            </p>

            <p className="mt-2 text-lg font-semibold">
              {user.registrationNumber}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Section
            </p>

            <p className="mt-2 text-lg font-semibold">
              {user.section}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-sm text-slate-400">
              Admission Year
            </p>

            <p className="mt-2 text-lg font-semibold">
              {user.admissionYear}
            </p>
          </div>
        </div>

        {/* Learning Section */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-8">
          <h2 className="text-2xl font-bold">
            Your Learning
          </h2>

          <p className="mt-2 text-slate-400">
            Semester subjects, study content, MCQs and PYQs will appear here.
          </p>
        </div>

      </div>
    </main>
  );
}