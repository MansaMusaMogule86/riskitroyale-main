"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { hasPermission } from "@/lib/model";
import { outreachChange, outreachColumns, outreachCommand, type OutreachRecord } from "@/lib/outreach";
import { localDemoEnabled } from "@/server/auth/config";
import { workspaceContext } from "@/server/db/workspace";

export async function updateOutreach(workspace: string, key: string, input: unknown, revision: number): Promise<{ record?: OutreachRecord; error?: string }> {
  if (localDemoEnabled()) return { error: "Development records are stored in the browser." };
  const { client, current } = await workspaceContext();
  if (workspace !== current.id || !hasPermission(current.role, "prospect")) return { error: "You cannot manage outreach in this workspace." };
  const command = outreachCommand.safeParse(input);
  if (!command.success) return { error: command.error.issues[0].message };
  if (!z.string().regex(/^[a-z0-9-]{1,100}$/).safeParse(key).success ||
      !Number.isSafeInteger(revision) || revision < 0) return { error: "Open the prospect again to refresh its outreach status." };
  const stale = { error: "This outreach record changed. Close the contact panel and refresh the workspace." };
  const { data: existing, error: lookupError } = await client.from("prospect_outreach").select("revision,status")
    .eq("workspace_id", current.id).eq("key", key).maybeSingle();
  if (lookupError) return { error: "Outreach could not be loaded. Check the database connection and migration." };
  if ((existing?.revision ?? 0) !== revision) return stale;
  const values = outreachChange(command.data, existing?.status, current.role);
  if (!values) return { error: "This outreach change is unavailable for your role or the current status." };

  const query = existing
    ? client.from("prospect_outreach").update(values).eq("workspace_id", current.id).eq("key", key).eq("revision", revision)
    : client.from("prospect_outreach").insert({ ...values, workspace_id: current.id, key });
  const { data, error } = await query.select(outreachColumns).maybeSingle();
  if (error?.code === "23505") {
    return error.message.includes("prospect_outreach_destination_unique")
      ? { error: "This destination is already in use by another prospect in this workspace." } : stale;
  }
  if (error) return { error: "The outreach change could not be saved." };
  if (!data) return stale;
  revalidatePath("/", "layout");
  return { record: data as OutreachRecord };
}
