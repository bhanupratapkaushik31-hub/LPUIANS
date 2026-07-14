import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/session";
import LandingClientContent from "./LandingClientContent";

export default async function Home() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  let isAuthenticated = false;
  let userRole = "USER";

  if (sessionToken) {
    const session = await verifySessionToken(sessionToken);
    if (session) {
      isAuthenticated = true;
      userRole = session.role;
    }
  }

  return (
    <LandingClientContent 
      isAuthenticated={isAuthenticated} 
      userRole={userRole} 
    />
  );
}