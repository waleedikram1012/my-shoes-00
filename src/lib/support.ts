import { cookies } from "next/headers";
import crypto from "crypto";

export function getOrSetGuestToken(): string {
  const cookieStore = cookies();
  let token = cookieStore.get("sole_guest_token")?.value;
  if (!token) {
    token = "gst_" + crypto.randomBytes(16).toString("hex");
    try {
      cookieStore.set("sole_guest_token", token, {
        httpOnly: true,
        path: "/",
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
    } catch (e) {
      // quiet if called where headers can't be set
    }
  }
  return token;
}
