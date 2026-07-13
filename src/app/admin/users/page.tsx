import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import ChangeUserRoleButton from "@/components/ChangeUserRoleButton";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

export default async function AdminUsersPage() {
  // Get session cookie
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  // Verify session
  const session = await verifySessionToken(sessionToken);

  if (!session) {
    redirect("/login");
  }

  // Check logged-in user's role
  const currentUser = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      role: true,
    },
  });

  if (!currentUser) {
    redirect("/login");
  }

  // Only ADMIN can access
  if (currentUser.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Get all registered users
  const users = await prisma.user.findMany({
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      fullName: true,
      registrationNumber: true,
      section: true,
      admissionYear: true,
      mobileNumber: true,
      role: true,
      createdAt: true,
    },
  });

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div>
          <Link
            href="/admin"
            className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
          >
            ← Back to Admin Dashboard
          </Link>

          <p className="mt-8 text-sm font-semibold text-blue-400">
            LPUIANS Administration
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Manage Users
          </h1>

          <p className="mt-3 text-slate-400">
            View registered users and manage their platform roles.
          </p>
        </div>

        {/* User Count */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6">
          <p className="text-sm text-slate-400">
            Total Registered Users
          </p>

          <p className="mt-2 text-4xl font-bold">
            {users.length}
          </p>
        </div>

        {/* Desktop Table */}
        <div className="mt-8 hidden overflow-hidden rounded-2xl border border-white/10 lg:block">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-300">
                    User
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-300">
                    Registration No.
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-300">
                    Section
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-300">
                    Admission Year
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-300">
                    Mobile Number
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-300">
                    Role
                  </th>

                  <th className="px-6 py-4 text-sm font-semibold text-slate-300">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/10">
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="bg-white/2 transition hover:bg-white/5"
                  >
                    {/* User */}
                    <td className="px-6 py-5">
                      <p className="font-semibold">
                        {user.fullName}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Joined{" "}
                        {user.createdAt.toLocaleDateString("en-IN")}
                      </p>
                    </td>

                    {/* Registration Number */}
                    <td className="px-6 py-5 text-sm text-slate-300">
                      {user.registrationNumber}
                    </td>

                    {/* Section */}
                    <td className="px-6 py-5 text-sm text-slate-300">
                      {user.section}
                    </td>

                    {/* Admission Year */}
                    <td className="px-6 py-5 text-sm text-slate-300">
                      {user.admissionYear}
                    </td>

                    {/* Mobile Number */}
                    <td className="px-6 py-5 text-sm text-slate-300">
                      {user.mobileNumber}
                    </td>

                    {/* Role */}
                    <td className="px-6 py-5">
                      <span
                        className={
                          user.role === "ADMIN"
                            ? "rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400"
                            : "rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-300"
                        }
                      >
                        {user.role}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="px-6 py-5">
                      <ChangeUserRoleButton
                        userId={user.id}
                        currentRole={user.role}
                        isCurrentUser={user.id === session.userId}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile / Tablet Cards */}
        <div className="mt-8 grid gap-4 lg:hidden">
          {users.map((user) => (
            <div
              key={user.id}
              className="rounded-2xl border border-white/10 bg-white/5 p-6"
            >
              {/* User Header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold">
                    {user.fullName}
                  </h2>

                  <p className="mt-1 text-sm text-blue-400">
                    {user.registrationNumber}
                  </p>
                </div>

                <span
                  className={
                    user.role === "ADMIN"
                      ? "rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400"
                      : "rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-300"
                  }
                >
                  {user.role}
                </span>
              </div>

              {/* User Information */}
              <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-500">
                    Section
                  </p>

                  <p className="mt-1 text-slate-300">
                    {user.section}
                  </p>
                </div>

                <div>
                  <p className="text-slate-500">
                    Admission Year
                  </p>

                  <p className="mt-1 text-slate-300">
                    {user.admissionYear}
                  </p>
                </div>

                <div className="col-span-2">
                  <p className="text-slate-500">
                    Mobile Number
                  </p>

                  <p className="mt-1 text-slate-300">
                    {user.mobileNumber}
                  </p>
                </div>
              </div>

              {/* Role Management */}
              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="mb-3 text-xs font-medium uppercase tracking-wide text-slate-500">
                  Role Management
                </p>

                <ChangeUserRoleButton
                  userId={user.id}
                  currentRole={user.role}
                  isCurrentUser={user.id === session.userId}
                />
              </div>
            </div>
          ))}
        </div>

        {/* No Users */}
        {users.length === 0 && (
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-10 text-center">
            <p className="text-slate-400">
              No registered users found.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}