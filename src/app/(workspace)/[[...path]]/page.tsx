import { notFound, redirect } from "next/navigation";
import { agentCatalog } from "@/lib/catalog";
import { aliases, pages } from "@/lib/navigation";

type Props = { params: Promise<{ path?: string[] }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  const path = "/" + ((await params).path ?? []).join("/");
  return { title: pages.find(page => page.path === path)?.label ?? "Workspace" };
}

export default async function WorkspacePage({ params }: Props) {
  const path = "/" + ((await params).path ?? []).join("/");
  if (Object.hasOwn(aliases, path)) redirect(aliases[path]);
  const agent = path.split("/")[2]?.toUpperCase();
  if (!pages.some(item => item.path === path) && !(path.startsWith("/agents/") &&
      path.split("/").length === 3 && agentCatalog.some(([name]) => name === agent))) notFound();
  return null;
}
