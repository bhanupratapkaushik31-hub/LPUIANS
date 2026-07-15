import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import OnboardingClientContent from "./OnboardingClientContent";

export default async function OnboardingPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/");
  }

  const session = await verifySessionToken(sessionToken);
  if (!session) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { programCode: true, fullName: true, role: true },
  });

  if (!user) {
    redirect("/");
  }

  // If user already has a program selected (or is admin), redirect to dashboard
  if (user.programCode || user.role === "ADMIN") {
    redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");
  }

  return <OnboardingClientContent fullName={user.fullName} />;
}
