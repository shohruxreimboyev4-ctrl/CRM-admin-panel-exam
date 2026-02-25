import { cookies } from "next/headers";
import GroupsClient from "./GroupsClient";

export default async function GroupsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value || null;

  return <GroupsClient token={token} />;
}
