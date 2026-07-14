import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifySessionToken } from "@/lib/session";
import LandingClientContent from "./LandingClientContent";

export default async function Home() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  let isAuthenticated = false;
  let userRole = "USER";
  let userFullName = "";

  if (sessionToken) {
    const session = await verifySessionToken(sessionToken);
    if (session) {
      isAuthenticated = true;
      userRole = session.role;

      // Query name for welcome card in hero panel
      try {
        const user = await prisma.user.findUnique({
          where: { id: session.userId },
          select: { fullName: true },
        });
        if (user) {
          userFullName = user.fullName;
        }
      } catch (err) {
        console.error("Prisma error in landing page user fetch:", err);
      }
    }
  }

  return (
    <LandingClientContent 
      isAuthenticated={isAuthenticated} 
      userRole={userRole} 
      userFullName={userFullName}
    />
  );
}