import { SignJWT, jwtVerify } from "jose";

const secret = process.env.SESSION_SECRET;

if (!secret) {
  throw new Error("SESSION_SECRET is not defined.");
}

const secretKey = new TextEncoder().encode(secret);

export type SessionPayload = {
  userId: string;
  registrationNumber: string;
  role: string;
};

export async function createSessionToken(
  payload: SessionPayload
) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey);
}

export async function verifySessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secretKey);

    return payload as SessionPayload;
  } catch {
    return null;
  }
}