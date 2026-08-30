import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || "sole_archive_secret_key_production_quality_2026"
);

export interface UserSessionPayload {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
}

export async function signJWT(payload: UserSessionPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET_KEY);
}

export async function verifyJWT(token: string): Promise<UserSessionPayload | null> {
  try {
    const verified = await jwtVerify(token, SECRET_KEY);
    return verified.payload as unknown as UserSessionPayload;
  } catch (error) {
    return null;
  }
}

export async function getSession(): Promise<UserSessionPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get("sole_token")?.value;
  if (!token) return null;
  return await verifyJWT(token);
}

export function setSessionCookie(token: string) {
  const cookieStore = cookies();
  cookieStore.set("sole_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });
}

export function removeSessionCookie() {
  const cookieStore = cookies();
  cookieStore.delete("sole_token");
}
