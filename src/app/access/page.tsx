import { AuthFrame } from "@/components/auth-ui";
import { signOut } from "@/server/actions";
export default async function Access({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const unavailable = (await searchParams).state === "unavailable";
  return <AuthFrame><h1>{unavailable ? "Workspace unavailable" : "Workspace access required"}</h1>
    <p>{unavailable ? "Workspace records are temporarily unavailable. Try signing in again." :
      "Ask a Riskit Royale workspace administrator to grant your account access."}</p>
    <form action={signOut}><button className="button">Back to sign in</button></form></AuthFrame>;
}
