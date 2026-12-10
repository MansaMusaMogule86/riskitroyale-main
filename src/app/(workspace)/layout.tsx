import { WorkspaceApp } from "@/components/workspace-app";
import { getWorkspaceData } from "@/server/db/workspace";

export const dynamic = "force-dynamic";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const data = await getWorkspaceData();
  return <WorkspaceApp key={data.current.id} initial={data}>{children}</WorkspaceApp>;
}
