// app/students/page.tsx
import { cookies } from "next/headers";
import StudentsClient from "./StudentsClient";

export default async function StudentsPage() {
  const cookieStore = cookies();
  const token = (await cookieStore).get("token")?.value || null;

  return <StudentsClient token={token} />;
}