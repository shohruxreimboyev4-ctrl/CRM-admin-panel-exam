import { cookies } from "next/headers";
import TeachersClient from "./TeachersClient";

export default async function TeachersPage() {
  const cookieStore = cookies();
  const token = (await cookieStore).get("token")?.value || null;

  return <TeachersClient token={token} />;
}
