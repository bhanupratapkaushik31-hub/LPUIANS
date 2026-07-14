import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import BugManager from "./BugManager";

export default async function AdminBugsPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/login");
  }

  const session = await verifySessionToken(sessionToken);
  if (!session) {
    redirect("/login");
  }

  const currentUser = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { role: true },
  });

  if (!currentUser || currentUser.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Fetch bug reports
  const bugReports = await prisma.bugReport.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          fullName: true,
          registrationNumber: true,
        },
      },
    },
  });

  // Serialize dates
  const serializedBugs = bugReports.map((bug) => ({
    ...bug,
    createdAt: bug.createdAt.toISOString(),
    updatedAt: bug.updatedAt.toISOString(),
  }));

  return (
    <main className="min-h-screen text-white px-6 py-12">
      <BugManager initialBugs={serializedBugs} />
    </main>
  );
}
