import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";

import AnnouncementManager from "./AnnouncementManager";

export default async function AdminAnnouncementsPage() {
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

  // Check role
  const currentUser = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      role: true,
    },
  });

  if (!currentUser || currentUser.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // Fetch current announcements
  const announcements = await prisma.announcement.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  // Convert Date properties to ISO strings for client compatibility
  const serializedAnnouncements = announcements.map((item) => ({
    id: item.id,
    title: item.title,
    content: item.content,
    createdAt: item.createdAt.toISOString(),
  }));

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <AnnouncementManager initialAnnouncements={serializedAnnouncements} />
    </main>
  );
}
