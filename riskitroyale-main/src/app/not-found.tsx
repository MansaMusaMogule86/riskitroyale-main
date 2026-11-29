import Link from "next/link";
import { AuthFrame } from "@/components/auth-ui";
export default function NotFound() {
  return <AuthFrame><h1>Workspace page unavailable</h1><p>Check the address or return to the command center.</p>
    <Link href="/command-center" className="button">Command Center</Link></AuthFrame>;
}
