import Link from "next/link";
import { Frame } from "@/components/frame";
export default function NotFound() {
  return <Frame><h1>Workspace page unavailable</h1><p>Check the address or return to the command center.</p>
    <Link href="/command-center" className="button">Command Center</Link></Frame>;
}
