import { writeFileSync } from "node:fs";
import { initialProspects, sourceCatalog, sprint } from "../src/lib/catalog.ts";

const workspace = "a0000000-0000-4000-8000-000000000001";
const quote = (value: string) => "'" + value.replaceAll("'", "''") + "'";
const array = (values: string[]) => "array[" + values.map(quote).join(",") + "]";
const ws = quote(workspace);
const sql = [
  "-- Generated from src/lib/catalog.ts. Original PDF contents are pending.",
  `insert into public.workspaces(id,name) values (${ws},'Riskit Royale') on conflict do nothing;`,
];
for (const source of sourceCatalog) {
  sql.push(`insert into public.sources(workspace_id,key,title,state,section) values (${[ws, ...[source.key,source.title,source.state,source.section].map(quote)].join(",")}) on conflict do nothing;`);
}
for (const p of initialProspects) {
  sql.push(`insert into public.prospects(workspace_id,key,name,language,categories,"references") values (${ws},${quote(p.key)},${quote(p.name)},${p.language ? quote(p.language) : "null"},${array(p.categories)},${array(p.references)}) on conflict do nothing;`);
  for (const reference of p.references) {
    sql.push(`insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,prospect_key)
values (${ws},'brief',${quote(reference.split(" · ").slice(0,2).join(" · "))},${quote(p.name)},${quote(p.name)},'Unverified',${quote(p.key)})
on conflict do nothing;`);
  }
}
sprint.forEach((title, index) => {
  sql.push(`insert into public.strategy_milestones(workspace_id,horizon,day,title,verification)
values (${ws},14,${index + 1},${quote(title)},'Provisional') on conflict do nothing;`);
  sql.push(`insert into public.source_citations(workspace_id,source_key,section,excerpt,original_terminology,verification,milestone_id)
select ${ws},'brief',${quote("18 · Day " + (index + 1))},${quote(title + ".")},${quote(title)},'Unverified',id
from public.strategy_milestones where workspace_id=${ws} and horizon=14 and day=${index + 1} on conflict do nothing;`);
});
writeFileSync("supabase/seed.sql", sql.join("\n") + "\n");
