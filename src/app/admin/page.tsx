import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export default async function AdminPage() {
  // Get session cookie
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  // Not logged in
  if (!sessionToken) {
    redirect("/login");
  }

  // Verify session
  const session = await verifySessionToken(sessionToken);

  if (!session) {
    redirect("/login");
  }

  // Get logged-in user
  const user = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      fullName: true,
      registrationNumber: true,
      role: true,
    },
  });

  // User not found
  if (!user) {
    redirect("/login");
  }

  // Only ADMIN can access this page
  if (user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Dashboard statistics
  const [userCount, semesterCount, subjectCount, announcementCount, bugCount, feedbackCount] = await Promise.all([
    prisma.user.count(),
    prisma.semester.count(),
    prisma.subject.count(),
    prisma.announcement.count(),
    prisma.bugReport.count(),
    prisma.feedback.count(),
  ]);

  return (
    <main className="min-h-screen text-white px-6 py-12">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-400">LPUIANS Administration</p>
            <h1 className="mt-2 text-4xl font-black text-white">Admin Dashboard</h1>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Welcome, {user.fullName}. Manage the LPUIANS platform here.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-xs font-bold text-slate-300 transition hover:bg-white/10 cursor-pointer whitespace-nowrap"
          >
            ← User Dashboard
          </Link>
        </div>

        {/* Statistics */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: "Total Users", value: userCount, color: "text-blue-400" },
            { label: "Total Semesters", value: semesterCount, color: "text-violet-400" },
            { label: "Total Subjects", value: subjectCount, color: "text-cyan-400" },
            { label: "Total Announcements", value: announcementCount, color: "text-indigo-400" },
            { label: "Active Bug Reports", value: bugCount, color: "text-red-400" },
            { label: "User Feedbacks Received", value: feedbackCount, color: "text-emerald-400" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-white/10 bg-[#0B1220]/60 p-6 shadow-xl">
              <p className="text-[10px] uppercase font-bold text-slate-500">{stat.label}</p>
              <p className={`mt-3 text-4xl font-black ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Management Section */}
        <section className="mt-12">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-400">Management</p>
          <h2 className="mt-2 text-3xl font-bold text-white">Manage Platform</h2>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                href: "/admin/subjects",
                title: "Subjects",
                description: "Add and manage subjects for Semester 1 to Semester 4.",
                cta: "Manage Subjects →",
              },
              {
                href: "/admin/content",
                title: "Study Content",
                description: "Manage units, topics, notes, MCQs and PYQs for all subjects.",
                cta: "Manage Content →",
              },
              {
                href: "/admin/users",
                title: "Users",
                description: "View registered users and manage platform access.",
                cta: "Manage Users →",
              },
              {
                href: "/admin/announcements",
                title: "Announcements",
                description: "Publish and delete global announcements for students.",
                cta: "Manage Notices →",
              },
              {
                href: "/admin/bugs",
                title: "Bug Reports",
                description: "Monitor reported platform issues, view page paths, and update tracking status.",
                cta: "Manage Bugs →",
              },
              {
                href: "/admin/feedback",
                title: "User Feedback",
                description: "Read student feedback, review star ratings, and clean up logs.",
                cta: "Manage Feedback →",
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-white/10 bg-[#0B1220]/50 p-6 transition hover:border-blue-500/30 hover:bg-blue-600/5 arch-card-interactive shadow-xl flex flex-col justify-between min-h-52 cursor-pointer"
              >
                <div>
                  <h3 className="text-lg font-bold text-white transition group-hover:text-blue-400">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-xs leading-relaxed text-slate-400">{item.description}</p>
                </div>
                <p className="mt-6 text-xs font-bold uppercase tracking-wider text-blue-400 group-hover:text-blue-300">
                  {item.cta}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}