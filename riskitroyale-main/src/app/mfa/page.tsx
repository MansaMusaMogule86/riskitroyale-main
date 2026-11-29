import { redirect } from "next/navigation";
import { AuthFrame, MfaForm } from "@/components/auth-ui";
import { signOut } from "@/server/actions";
import { authClient } from "@/server/auth/client";
export const dynamic = "force-dynamic";
export default async function MfaPage() {
  const client = await authClient();
  const result = await client?.auth.getClaims();
  if (!client || !result?.data?.claims.sub) redirect("/login");
  if (result.data.claims.aal === "aal2") redirect("/command-center");
  const { data } = await client.auth.mfa.listFactors();
  return <AuthFrame><MfaForm factor={data?.totp[0]?.id} />
    <form action={signOut} className="auth-links"><button type="submit" className="text-button">Sign out</button></form></AuthFrame>;
}
