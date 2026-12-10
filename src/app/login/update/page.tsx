import { redirect } from "next/navigation";
import { AuthForm, AuthFrame } from "@/components/auth-ui";
import { authClient } from "@/server/auth/client";
export const dynamic = "force-dynamic";
export default async function UpdatePassword() {
  const client = await authClient();
  const result = await client?.auth.getClaims();
  if (!result?.data?.claims.sub) redirect("/login/recovery?expired=1");
  return <AuthFrame><AuthForm mode="update" configured /></AuthFrame>;
}
