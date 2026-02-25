import { cookies } from "next/headers";
import MenagersClient from "./MenagersClient";

const API = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

type Manager = {
  _id?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  role?: string;
  status?: string;
};

export default async function MenagersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  const res = await fetch(`${API}/api/staff/all-managers`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });

  const raw = await res.json().catch(() => ({}));

  const rows: Manager[] =
    (Array.isArray(raw) && raw) ||
    (Array.isArray(raw?.data) && raw.data) ||
    (Array.isArray(raw?.managers) && raw.managers) ||
    [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Foydalanuvchilar ro&apos;yxati</h1>
      <MenagersClient rows={rows} />
    </div>
  );
}
