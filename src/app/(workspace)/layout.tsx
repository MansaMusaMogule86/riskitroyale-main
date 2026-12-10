import { WorkspaceApp } from "@/components/workspace-app";
import { developmentData } from "@/lib/fixtures";

// Fixture dates are relative to today, so render per request.
export const dynamic = "force-dynamic";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <WorkspaceApp initial={developmentData()}>{children}</WorkspaceApp>;
}
