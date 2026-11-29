import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const wsA = "a0000000-0000-4000-8000-000000000001";
const wsB = "a0000000-0000-4000-8000-000000000002";
const manager = "b0000000-0000-4000-8000-000000000001";
const viewer = "b0000000-0000-4000-8000-000000000002";
const founder = "b0000000-0000-4000-8000-000000000003";
const db = new PGlite();

async function as<T>(id: string, aal: "aal1" | "aal2", exec: (tx: PGlite) => Promise<T>) {
  return db.transaction(async tx => {
    await tx.exec("set local role authenticated");
    await tx.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub: id, aal })]);
    return exec(tx as unknown as PGlite);
  });
}

beforeAll(async () => {
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    grant usage on schema auth to public;
    create table auth.users(id uuid primary key);
    create function auth.jwt() returns jsonb language sql stable as
      $$select nullif(current_setting('request.jwt.claims',true),'')::jsonb$$;
    create function auth.uid() returns uuid language sql stable as
      $$select (auth.jwt()->>'sub')::uuid$$;
  `);
  const migrationDir = "supabase/migrations";
  for (const migration of readdirSync(migrationDir).sort()) await db.exec(readFileSync(`${migrationDir}/${migration}`, "utf8"));
  const seed = readFileSync("supabase/seed.sql", "utf8");
  await db.exec(seed);
  await db.exec(seed);
  await db.exec(`
    insert into auth.users values ('${manager}'),('${viewer}'),('${founder}');
    insert into public.workspaces(id,name) values ('${wsB}','Other workspace');
    insert into public.workspace_memberships values
      ('${wsA}','${manager}','Marketing Manager'),('${wsA}','${viewer}','Read-only Viewer'),('${wsA}','${founder}','Founder'),
      ('${wsB}','${viewer}','Head of Marketing');
  `);
});
afterAll(async () => db.close());

describe("database authorization and integrity", () => {
  it("limits seeded records to an authorized workspace and prevents anonymous access", async () => {
    const prospects = await as(manager, "aal1", tx => tx.query("select name from public.prospects where workspace_id=$1", [wsA]));
    expect(prospects.rows).toHaveLength(17);
    const outside = await as(manager, "aal1", tx => tx.query("select * from public.workspaces where id=$1", [wsB]));
    expect(outside.rows).toHaveLength(0);
    await expect(db.transaction(async tx => {
      await tx.exec("set local role anon");
      return tx.query("select * from public.prospects");
    })).rejects.toThrow(/permission denied/);
  });

  it("blocks both viewer writes and cross-workspace inserts", async () => {
    const insert = (tx: PGlite, workspace: string) => tx.query(
      "insert into public.entries(workspace_id,kind,title,status,priority) values($1,'mission','Launch','Planned','Normal')", [workspace]);
    await expect(as(viewer, "aal1", tx => insert(tx, wsA))).rejects.toThrow(/row-level security/);
    await expect(as(manager, "aal1", tx => insert(tx, wsB))).rejects.toThrow(/row-level security/);
  });

  it("enforces MFA for privileged records and restricts audit writes", async () => {
    expect((await as(founder, "aal1", tx => tx.query("select id from public.audit_events"))).rows).toHaveLength(0);
    expect((await as(founder, "aal2", tx => tx.query("select id from public.audit_events"))).rows.length).toBeGreaterThan(0);
    await expect(as(founder, "aal2", tx => tx.query("delete from public.audit_events"))).rejects.toThrow(/permission denied/);
  });

  it("persists task edits and captures the lifecycle in the audit table", async () => {
    const inserted = await as(manager, "aal1", tx => tx.query<{ id: string }>(
      "insert into public.entries(workspace_id,kind,title,status,priority) values($1,'task','Read reports','To do','High') returning id", [wsA]));
    const id = inserted.rows[0].id;
    await as(manager, "aal1", tx => tx.query("update public.entries set status='Completed' where id=$1", [id]));
    const audit = await as(founder, "aal2", tx => tx.query(
      "select new_status from public.audit_events where record_key=$1 order by id", [id]));
    expect(audit.rows).toEqual([{ new_status: "To do" }, { new_status: "Completed" }]);
  });

  it("rejects cross-workspace task links and cyclic dependencies", async () => {
    const inserted = await db.query<{ id: string }>(
      "insert into public.entries(workspace_id,kind,title,status,priority) values($1,'mission','Other launch','Planned','Normal') returning id", [wsB]);
    await expect(as(manager, "aal1", tx => tx.query(
      "insert into public.entries(workspace_id,kind,title,status,priority,mission_id) values($1,'task','Outside link','To do','Normal',$2)",
      [wsA, inserted.rows[0].id]))).rejects.toThrow(/foreign key/);
    const pair = await as(manager, "aal1", tx => tx.query<{ id: string }>(
      "insert into public.entries(workspace_id,kind,title,status,priority) values($1,'task','Dependency A','To do','Normal'),($1,'task','Dependency B','To do','Normal') returning id", [wsA]));
    const [a, b] = pair.rows.map(row => row.id);
    await as(manager, "aal1", tx => tx.query("update public.entries set dependency_id=$2 where id=$1", [a, b]));
    await expect(as(manager, "aal1", tx => tx.query("update public.entries set dependency_id=$2 where id=$1", [b, a]))).rejects.toThrow(/cycle/);
  });

  it("gates experiment activation and records leadership approval and compliance", async () => {
    const inserted = await as(manager, "aal1", tx => tx.query<{ id: string }>(
      "insert into public.entries(workspace_id,kind,title,status,priority,approval) values($1,'opportunity','New format','Awaiting approval','Normal','Pending') returning id", [wsA]));
    const id = inserted.rows[0].id;
    await expect(as(manager, "aal1", tx => tx.query("update public.entries set status='Running' where id=$1", [id]))).rejects.toThrow(/check constraint/);
    await expect(as(manager, "aal1", tx => tx.query("update public.entries set approval='Approved' where id=$1", [id]))).rejects.toThrow(/workspace leadership/);
    await as(founder, "aal2", tx => tx.query("update public.entries set approval='Approved',compliance='Cleared' where id=$1", [id]));
    await as(manager, "aal1", tx => tx.query("update public.entries set status='Running' where id=$1", [id]));
  });

  it("replays the seed without adding duplicate citations and uses no invented page numbers", async () => {
    const citations = await as(manager, "aal1", tx => tx.query<{ section: string; page: number | null; excerpt: string }>(
      "select section,page,excerpt from public.source_citations order by section"));
    expect(citations.rows).toHaveLength(33);
    expect(citations.rows.every(row => row.page === null)).toBe(true);
    expect(citations.rows.find(row => row.section === "18 · Day 1")?.excerpt).toBe("Founding cohort preparation.");
  });
});

describe("prospect outreach", () => {
  it("requires leadership approval, reserves one destination per workspace, audits changes and honors opt-outs", async () => {
    const create = (tx: PGlite, key: string, destination: string) => tx.query(
      `insert into public.prospect_outreach(workspace_id,key,channel,destination,source_url,basis,subject,body,status)
       values($1,$2,'email',$3,'https://example.com/contact','Requested a proposal','Partnership','Hello','Draft') returning status,revision`,
      [wsA, key, destination]);
    expect((await as(manager, "aal1", tx => create(tx, "bankless", "team@example.com"))).rows)
      .toEqual([{ status: "Draft", revision: 1 }]);
    await expect(as(manager, "aal1", tx => create(tx, "the-defiant", "TEAM@example.com"))).rejects.toThrow(/unique constraint/);
    const newStatus = (tx: PGlite, status: string) => tx.query(
      "update public.prospect_outreach set status=$1 where key='bankless' returning status,revision", [status]);
    await expect(as(manager, "aal1", tx => newStatus(tx, "Approved"))).rejects.toThrow(/transition/);
    expect((await as(viewer, "aal1", tx => tx.query("select key from public.prospect_outreach"))).rows).toEqual([]);
    expect((await as(founder, "aal1", tx => tx.query("select key from public.prospect_outreach"))).rows).toEqual([]);
    expect((await as(founder, "aal2", tx => newStatus(tx, "Approved"))).rows).toEqual([{ status: "Approved", revision: 2 }]);
    await expect(as(manager, "aal1", tx => tx.query("update public.prospect_outreach set body='Replacement' where key='bankless'")))
      .rejects.toThrow(/transition/);
    expect((await as(manager, "aal1", tx => newStatus(tx, "Contacted"))).rows).toEqual([{ status: "Contacted", revision: 3 }]);
    expect((await as(manager, "aal1", tx => newStatus(tx, "Do not contact"))).rows).toEqual([{ status: "Do not contact", revision: 4 }]);
    await expect(as(founder, "aal2", tx => newStatus(tx, "Draft"))).rejects.toThrow(/transition/);
    const events = await as(founder, "aal2", tx => tx.query(
      "select new_status from public.audit_events where entity='prospect_outreach' and record_key='bankless' order by id"));
    expect(events.rows).toEqual(["Draft", "Approved", "Contacted", "Do not contact"].map(new_status => ({ new_status })));
  });
});
