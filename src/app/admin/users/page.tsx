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
    <main className="min-h-screen text-white px-6 py-12">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div>
          <Link
            href="/admin"
            className="text-xs font-bold uppercase tracking-wider text-blue-400 transition hover:text-blue-300"
          >
            ← Back to Admin Dashboard
          </Link>

          <p className="mt-8 text-xs font-bold uppercase tracking-wider text-blue-400">
            LPUIANS Administration
          </p>

          <h1 className="mt-2 text-4xl font-black text-white">Manage Users</h1>

          <p className="mt-2 text-slate-400 text-xs leading-relaxed">
            View registered users and manage their platform roles.
          </p>
        </div>

        {/* User Count */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#0B1220]/60 p-6 shadow-xl">
          <p className="text-[10px] uppercase font-bold text-slate-500">Total Registered Users</p>
          <p className="mt-2 text-4xl font-black text-blue-400">{users.length}</p>
        </div>

        {/* Desktop Table */}
        <div className="mt-8 hidden overflow-hidden rounded-2xl border border-white/10 bg-[#0B1220]/60 shadow-xl lg:block">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="border-b border-white/10">
                <tr>
                  {["User", "Registration No.", "Section", "Admission Year", "Mobile Number", "Role", "Action"].map((h) => (
                    <th key={h} className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-white/5">
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="transition hover:bg-white/[0.02]"
                  >
                    <td className="px-6 py-5">
                      <p className="font-bold text-white text-sm">{user.fullName}</p>
                      <p className="mt-1 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                        Joined {user.createdAt.toLocaleDateString("en-IN")}
                      </p>
                    </td>

                    <td className="px-6 py-5 text-xs font-bold text-slate-300">
                      {user.registrationNumber}
                    </td>

                    <td className="px-6 py-5 text-xs text-slate-400 font-medium">
                      {user.section}
                    </td>

                    <td className="px-6 py-5 text-xs text-slate-400 font-medium">
                      {user.admissionYear}
                    </td>

                    <td className="px-6 py-5 text-xs text-slate-400 font-medium">
                      {user.mobileNumber}
                    </td>

                    <td className="px-6 py-5">
                      <span className={
                        user.role === "ADMIN"
                          ? "rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[10px] font-bold text-blue-400"
                          : "rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold text-slate-400"
                      }>
                        {user.role}
                      </span>
                    </td>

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
              className="rounded-2xl border border-white/10 bg-[#0B1220]/50 p-6 shadow-xl"
            >
              {/* User Header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-white">{user.fullName}</h2>
                  <p className="mt-1 text-xs font-bold text-blue-400">{user.registrationNumber}</p>
                </div>

                <span className={
                  user.role === "ADMIN"
                    ? "rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[10px] font-bold text-blue-400"
                    : "rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold text-slate-400"
                }>
                  {user.role}
                </span>
              </div>

              {/* User Information */}
              <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-500">Section</p>
                  <p className="mt-1 text-xs font-bold text-slate-300">{user.section}</p>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-500">Admission Year</p>
                  <p className="mt-1 text-xs font-bold text-slate-300">{user.admissionYear}</p>
                </div>

                <div className="col-span-2">
                  <p className="text-[10px] font-bold uppercase text-slate-500">Mobile Number</p>
                  <p className="mt-1 text-xs font-bold text-slate-300">{user.mobileNumber}</p>
                </div>
              </div>

              {/* Role Management */}
              <div className="mt-6 border-t border-white/5 pt-5">
                <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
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
          <div className="mt-8 rounded-2xl border border-dashed border-white/10 p-12 text-center bg-white/[0.01]">
            <p className="text-slate-500 text-xs font-medium">No registered users found.</p>
          </div>
        )}
      </div>
    </main>
  );
}