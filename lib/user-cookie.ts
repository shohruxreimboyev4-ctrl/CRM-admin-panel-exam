import { cookies } from "next/headers";

export type AuthUser = {
  _id?: string;
  id?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  role?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
};

export async function getTokenFromCookie() {
  return (await cookies()).get("token")?.value || null;
}

export async function getUserFromCookie(): Promise<AuthUser | null> {
  const raw = (await cookies()).get("user")?.value;
  if (!raw) return null;

  try {
    return JSON.parse(decodeURIComponent(raw));
  } catch {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
}
