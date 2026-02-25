import { cookies } from "next/headers";
import CoursesClient from "./CoursesClient";

export default async function CoursesPage() {
  const cookieStore = cookies();
  const token = (await cookieStore).get("token")?.value || null;

  return <CoursesClient token={token} />;
}