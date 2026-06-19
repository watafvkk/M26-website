import { cookies } from "next/headers";
import { getUserById } from "./store";
import { COOKIE_NAME, verifySessionToken } from "./session";
import type { PublicUser } from "./types";
import { toPublicUser } from "./types";

export async function getSessionUser(): Promise<PublicUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  if (!session) return null;

  const user = getUserById(session.userId);
  return user ? toPublicUser(user) : null;
}

export async function requireSessionUser(): Promise<PublicUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}
