import { AuthForm, AuthFrame } from "@/components/auth-ui";
import { supabaseConfig } from "@/server/auth/config";
export default async function Recovery({ searchParams }: { searchParams: Promise<{ expired?: string }> }) {
  return <AuthFrame><AuthForm mode="recovery" configured={Boolean(supabaseConfig())} expired={(await searchParams).expired === "1"} /></AuthFrame>;
}
