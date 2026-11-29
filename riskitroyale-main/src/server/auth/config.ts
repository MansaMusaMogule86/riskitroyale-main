export function localDemoEnabled() {
  return process.env.NODE_ENV === "development" && process.env.ROYAL_LOCAL_DEMO === "1";
}
export function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return { url, key };
}
export const privilegedRoles = ["Founder", "Head of Marketing", "Developer"];
