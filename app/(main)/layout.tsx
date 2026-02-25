import MainShell from "@/components/MainShell";
import { cookies } from "next/headers";

type UserCookie = {
  id?: string;
  _id?: string;
  name?: string;
  surname?: string;
  role?: string;
  email?: string;
  phone?: string;
  avatar?: string;
};

function isUserCookie(value: unknown): value is UserCookie {
  if (typeof value !== "object" || value === null) return false;

  // Eng minimal tekshiruv: object bo‘lsa yetarli (cookie ichida turli fieldlar bo‘lishi mumkin)
  return true;
}

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const userRaw = cookieStore.get("user")?.value || null;

  let user: UserCookie | null = null;

  try {
    const parsed: unknown = userRaw ? JSON.parse(userRaw) : null;
    user = isUserCookie(parsed) ? parsed : null;
  } catch {
    user = null;
  }

  return <MainShell user={user}>{children}</MainShell>;
}
