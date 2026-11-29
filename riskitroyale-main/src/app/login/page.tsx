import { AuthForm, AuthFrame } from "@/components/auth-ui";
import { localDemoEnabled, supabaseConfig } from "@/server/auth/config";
export const dynamic = "force-dynamic";
export default function Login() {
  return <AuthFrame><AuthForm mode="sign-in" configured={Boolean(supabaseConfig())} demo={localDemoEnabled()} /></AuthFrame>;
}
