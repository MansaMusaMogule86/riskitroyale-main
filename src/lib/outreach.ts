import { z } from "zod";
import type { Role } from "./model";

export function httpsAddress(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && url.hostname.includes(".") ? url : undefined;
  } catch {
    return undefined;
  }
}

const publicUrl = z.string().trim().max(800).refine(value => Boolean(httpsAddress(value)), "Use a public HTTPS link.");
const fields = z.object({
  channel: z.enum(["email", "social"]),
  destination: z.string().trim().min(1).max(800),
  source_url: publicUrl,
  basis: z.string().trim().min(1, "Record consent or the applicable outreach basis.").max(500),
  subject: z.string().trim().max(180).regex(/^[^\r\n]*$/, "Use a single-line subject."),
  body: z.string().trim().min(1, "Write the outreach message.").max(2000),
}).superRefine((draft, ctx) => {
  if (draft.channel === "email" && (!z.email().max(254).safeParse(draft.destination).success || !draft.subject)) {
    ctx.addIssue({ code: "custom", path: ["destination"], message: "Enter a public business email and a subject." });
  }
  if (draft.channel === "social" && !httpsAddress(draft.destination)) {
    ctx.addIssue({ code: "custom", path: ["destination"], message: "Enter a public HTTPS profile link." });
  }
});

export const outreachCommand = z.union([
  z.object({ type: z.literal("draft"), fields }),
  z.object({ type: z.enum(["approve", "contacted", "suppress"]) }),
]);
export type OutreachCommand = z.infer<typeof outreachCommand>;
export type OutreachFields = z.infer<typeof fields>;
export type OutreachStatus = "Draft" | "Approved" | "Contacted" | "Do not contact";
export type OutreachRecord = OutreachFields & { key: string; status: OutreachStatus; revision: number };
export const outreachColumns = "key,channel,destination,source_url,basis,subject,body,status,revision";
export const blankOutreach: OutreachFields = { channel: "email", destination: "", source_url: "", basis: "", subject: "", body: "" };

export function canApproveOutreach(role: Role) {
  return role === "Founder" || role === "Head of Marketing";
}

export function outreachChange(command: OutreachCommand, status: OutreachStatus | undefined, role: Role) {
  if (status === "Do not contact") return null;
  if (command.type === "suppress") return { status: "Do not contact" as const };
  if (command.type === "draft" && status !== "Contacted") {
    const { channel, destination, source_url, ...draft } = command.fields;
    const profile = channel === "social" ? httpsAddress(destination) : undefined;
    if (profile) {
      profile.searchParams.sort();
      profile.hash = "";
      profile.pathname = profile.pathname.replace(/\/+$/, "");
    }
    return {
      ...draft, channel, destination: profile ? profile.href : destination.toLowerCase(),
      source_url: httpsAddress(source_url)?.href ?? source_url, status: "Draft" as const,
    };
  }
  if (command.type === "approve" && status === "Draft" && canApproveOutreach(role)) return { status: "Approved" as const };
  if (command.type === "contacted" && status === "Approved") return { status: "Contacted" as const };
  return null;
}

export function outreachLink(record: OutreachRecord) {
  if (record.status !== "Approved" || !fields.safeParse(record).success) return undefined;
  if (record.channel === "social") return httpsAddress(record.destination)?.href;
  const recipient = encodeURIComponent(record.destination).replace("%40", "@");
  return `mailto:${recipient}?subject=${encodeURIComponent(record.subject)}&body=${encodeURIComponent(record.body)}`;
}
