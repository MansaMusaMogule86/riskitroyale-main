"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { providerCatalog } from "@/lib/catalog";
import { entrySchema, hasPermission, type EntryInput } from "@/lib/model";
import { workspaceContext } from "@/server/db/workspace";
import { authClient } from "@/server/auth/client";
import { localDemoEnabled } from "@/server/auth/config";

type Result = { error?: string; success?: string };

const validateId = z.uuid();
const environmentError = "Secure authentication is awaiting configuration.";

export async function saveEntry(input: EntryInput, id?: string): Promise<Result> {
  if (localDemoEnabled()) return { error: "Development records are stored in the browser." };
  const { client, current } = await workspaceContext();
  const parsed = entrySchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { mission_id, dependency_id, starts_on, due_on, kind, ...values } = parsed.data;
  if (!hasPermission(current.role, kind)) return { error: "Your role cannot save this record." };
  if (id && (!validateId.safeParse(id).success || id === dependency_id)) return { error: "Select a valid record and dependency." };
  const fields = { ...values, mission_id: mission_id || null, dependency_id: dependency_id || null,
    starts_on: starts_on || null, due_on: due_on || null };
  const query = id ? client.from("entries").update(fields).eq("id", id).eq("workspace_id", current.id).eq("kind", kind)
    : client.from("entries").insert({ ...fields, kind, workspace_id: current.id });
  const { data, error } = await query.select("id").maybeSingle();
  if (error?.code === "42501") return { error: "Your role does not have permission to make this change." };
  if (error?.code === "23503") return { error: "Select a mission and dependency from this workspace." };
  if (error?.code === "23514") return { error: "Check the dates, dependency chain and approval requirements." };
  if (error || !data) return { error: "The record could not be saved." };
  revalidatePath("/", "layout");
  return {};
}

export async function deleteEntry(id: string): Promise<Result> {
  if (localDemoEnabled()) return { error: "Development records are stored in the browser." };
  const { client, current } = await workspaceContext();
  if (!validateId.safeParse(id).success) return { error: "Select a valid record." };
  const { data, error } = await client.from("entries").delete().eq("workspace_id", current.id).eq("id", id).select("id").maybeSingle();
  if (error?.code === "23503") return { error: "Remove linked records or dependencies before deleting this record." };
  if (error || !data) return { error: "Deletion failed. Check your permissions and try again." };
  revalidatePath("/", "layout");
  return {};
}

export async function saveProspectNote(key: string, notes: string): Promise<Result> {
  if (localDemoEnabled()) return { error: "Development records are stored in the browser." };
  const { client, current } = await workspaceContext();
  if (!hasPermission(current.role, "prospect") || !z.string().max(4000).safeParse(notes).success ||
      !z.string().regex(/^[a-z0-9-]{1,100}$/).safeParse(key).success) return { error: "This prospect note cannot be saved." };
  const { data, error } = await client.from("prospects").update({ notes }).eq("workspace_id", current.id).eq("key", key).select("key").maybeSingle();
  if (error || !data) return { error: "The note could not be saved." };
  revalidatePath("/", "layout");
  return {};
}

export async function saveIntegrationPreference(provider: string, enabled: boolean): Promise<Result> {
  if (localDemoEnabled()) return { error: "Development records are stored in the browser." };
  const { client, current } = await workspaceContext();
  if (!hasPermission(current.role, "integration") || typeof enabled !== "boolean" ||
      !providerCatalog.some(([name]) => name === provider)) return { error: "This integration preference cannot be changed." };
  const applyUpdate = () => client.from("integration_preferences").update({ enabled })
    .eq("workspace_id", current.id).eq("provider", provider).select("provider").maybeSingle();
  const updated = await applyUpdate();
  if (updated.error) return { error: "The preference could not be saved." };
  if (!updated.data) {
    const inserted = await client.from("integration_preferences").insert({ workspace_id: current.id, provider, enabled });
    if (inserted.error?.code === "23505") {
      const retried = await applyUpdate();
      if (retried.error || !retried.data) return { error: "The preference could not be saved." };
    } else if (inserted.error) {
      return { error: "The preference could not be saved." };
    }
  }
  revalidatePath("/", "layout");
  return {};
}

export async function switchWorkspace(id: string) {
  if (localDemoEnabled()) return;
  const client = await authClient();
  if (!client || !validateId.safeParse(id).success) redirect("/login");
  const { data } = await client.auth.getClaims();
  if (!data?.claims.sub) redirect("/login");
  const { data: membership } = await client.from("workspace_memberships").select("workspace_id")
    .eq("workspace_id", id).eq("user_id", data.claims.sub).maybeSingle();
  if (membership) (await cookies()).set("royal_workspace", id, {
    httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production",
  });
  redirect("/command-center");
}

export async function signIn(_: Result, form: FormData): Promise<Result> {
  const client = await authClient();
  if (!client) return { error: environmentError };
  const email = z.email().max(254).safeParse(form.get("email"));
  const password = z.string().min(1).max(1024).safeParse(form.get("password"));
  if (!email.success || !password.success) return { error: "Enter a valid email and password." };
  const { error } = await client.auth.signInWithPassword({ email: email.data, password: password.data });
  if (error) return { error: "Sign-in failed. Check your credentials and email confirmation." };
  redirect("/command-center");
}

export async function signOut() {
  const client = await authClient();
  await client?.auth.signOut({ scope: "local" });
  (await cookies()).delete("royal_workspace");
  redirect("/login");
}

export async function sendRecovery(_: Result, form: FormData): Promise<Result> {
  const client = await authClient();
  const origin = process.env.ROYAL_APP_ORIGIN;
  if (!client || !origin) return { error: environmentError };
  const email = z.email().max(254).safeParse(form.get("email"));
  if (!email.success) return { error: "Enter a valid work email." };
  await client.auth.resetPasswordForEmail(email.data, { redirectTo: new URL("/auth/callback", origin).toString() });
  return { success: "If the email belongs to an account, a recovery link will be sent." };
}

export async function changePassword(_: Result, form: FormData): Promise<Result> {
  const client = await authClient();
  if (!client) return { error: environmentError };
  const { data } = await client.auth.getClaims();
  if (!data?.claims.sub) return { error: "Request a new recovery link." };
  const password = z.string().min(12).max(72).safeParse(form.get("password"));
  if (!password.success) return { error: "Enter a password with 12–72 characters." };
  const { error } = await client.auth.updateUser({ password: password.data });
  if (error) return { error: "The password could not be updated. Check the recovery link and password requirements." };
  await client.auth.signOut({ scope: "global" });
  redirect("/login");
}

export async function enrollMfa() {
  const client = await authClient();
  if (!client) return { error: environmentError };
  const { data: list } = await client.auth.mfa.listFactors();
  if (list?.totp.length) return { error: "An authenticator is already enrolled." };
  const { data, error } = await client.auth.mfa.enroll({ factorType: "totp", issuer: "Royal Intelligence" });
  if (error) return { error: "Authenticator enrollment could not start." };
  return { id: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}

export async function verifyMfa(_: Result, form: FormData): Promise<Result> {
  const client = await authClient();
  if (!client) return { error: environmentError };
  const factor = z.uuid().safeParse(form.get("factor"));
  const code = z.string().regex(/^\d{6}$/).safeParse(form.get("code"));
  if (!factor.success || !code.success) return { error: "Enter the six-digit authenticator code." };
  const { error } = await client.auth.mfa.challengeAndVerify({ factorId: factor.data, code: code.data });
  if (error) return { error: "The code could not be verified. Try a new code." };
  redirect("/command-center");
}
