import { cookies } from "next/headers";
import PaymentClient from "./PaymentClient";

export default async function PaymentPage() {
  const token = (await cookies()).get("token")?.value || null;
  return <PaymentClient token={token} />;
}
