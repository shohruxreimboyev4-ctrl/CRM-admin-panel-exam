import { cookies } from "next/headers";

const API = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

export async function apiGet(path: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const res = await fetch(`${API}${path}`, {
    method: "GET",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || "API error");
  }
  return data;
}
