import { cookies } from "next/headers";
import AdminsClientContent from "./AdminsClientContent";

export default async function AdminsPage() {
  const cookieStore = await cookies();

  // ✅ HttpOnly bo‘lsa ham SERVER bemalol o‘qiydi
  const token =
    cookieStore.get("token")?.value ||
    cookieStore.get("accessToken")?.value ||
    cookieStore.get("jwt")?.value ||
    null;

  // agar token user cookie ichida bo‘lsa:
  let tokenFromUser: string | null = null;
  if (!token) {
    const userRaw = cookieStore.get("user")?.value || null;
    if (userRaw) {
      try {
        const user = JSON.parse(userRaw);
        tokenFromUser =
          user?.token ||
          user?.accessToken ||
          user?.jwt ||
          user?.data?.token ||
          null;
      } catch {
        tokenFromUser = null;
      }
    }
  }

  return <AdminsClientContent token={token || tokenFromUser} />;
}
