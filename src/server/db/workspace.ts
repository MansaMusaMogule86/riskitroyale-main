import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { authClient } from "@/server/auth/client";
import { localDemoEnabled, privilegedRoles } from "@/server/auth/config";
import { developmentData } from "@/lib/fixtures";
import { hasPermission, type Entry, type Workspace, type WorkspaceData } from "@/lib/model";
import { outreachColumns, type OutreachRecord } from "@/lib/outreach";

export const workspaceContext = cache(async () => {
  const client = await authClient();
  if (!client) redirect("/login");
  const { data, error } = await client.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) redirect("/login");
  const { data: memberships, error: failure } = await client.from("workspace_memberships")
    .select("workspace_id,role,workspaces(name)").eq("user_id", claims.sub);
  if (failure) redirect("/access?state=unavailable");
  const workspaces = (memberships ?? []).flatMap(row => {
    const related = row.workspaces as unknown as { name: string } | null;
    return related ? [{ id: row.workspace_id, role: row.role, name: related.name } as Workspace] : [];
  }).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  const selection = (await cookies()).get("royal_workspace")?.value;
  const current = workspaces.find(item => item.id === selection) ?? workspaces[0];
  if (!current) redirect("/access");
  if (privilegedRoles.includes(current.role) && claims.aal !== "aal2") redirect("/mfa");
  return { client, current, workspaces, email: claims.email ?? "Member" };
});

export const getWorkspaceData = cache(async (): Promise<WorkspaceData> => {
  if (localDemoEnabled()) return developmentData();
  const { client, current, workspaces, email } = await workspaceContext();
  const [entries, prospects, sources, integrations, milestones, outreach] = await Promise.all([
    client.from("entries").select("*").eq("workspace_id", current.id).order("created_at", { ascending: false }).limit(500),
    client.from("prospects").select("key,name,language,categories,references,verification,notes").eq("workspace_id", current.id).order("name"),
    client.from("sources").select("key,title,state,section").eq("workspace_id", current.id).order("key"),
    client.from("integration_preferences").select("provider,enabled,updated_at").eq("workspace_id", current.id),
    client.from("strategy_milestones").select("id,horizon,day,title,verification").eq("workspace_id", current.id).order("day"),
    hasPermission(current.role, "prospect")
      ? client.from("prospect_outreach").select(outreachColumns).eq("workspace_id", current.id)
      : { data: [], error: null },
  ]);
  return {
    demo: false, current, workspaces, email,
    entries: (entries.data ?? []).map(row => ({
      ...row, starts_on: row.starts_on ?? "", due_on: row.due_on ?? "", mission_id: row.mission_id ?? "",
      dependency_id: row.dependency_id ?? "", budget_aed: Number(row.budget_aed),
    })) as Entry[],
    prospects: prospects.data ?? [], outreach: (outreach.data ?? []) as OutreachRecord[], sources: sources.data ?? [], integrations: integrations.data ?? [], milestones: milestones.data ?? [],
    error: [entries, prospects, sources, integrations, milestones, outreach].some(result => result.error)
      ? "Some workspace records could not be loaded. Refresh to retry." : undefined,
  };
});
