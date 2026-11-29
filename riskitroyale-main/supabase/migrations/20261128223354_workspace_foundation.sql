create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create type public.workspace_role as enum (
  'Founder', 'Head of Marketing', 'Marketing Manager', 'Content Editor', 'Community Manager',
  'Analyst', 'Finance Reviewer', 'Compliance Reviewer', 'Developer', 'Read-only Viewer'
);

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  created_at timestamptz not null default now()
);

create table public.workspace_memberships (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.workspace_role not null,
  primary key (workspace_id, user_id)
);
create index membership_user_idx on public.workspace_memberships(user_id, workspace_id);

create table public.entries (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete restrict,
  kind text not null,
  title text not null check (char_length(btrim(title)) between 1 and 150),
  summary text not null default '' check (char_length(summary) <= 4000),
  status text not null,
  priority text not null check (priority in ('Critical', 'High', 'Normal', 'Low')),
  owner text not null default '' check (char_length(owner) <= 100),
  starts_on date,
  due_on date,
  mission_id uuid,
  mission_kind text generated always as ('mission') stored,
  dependency_id uuid,
  effort_minutes integer not null default 0 check (effort_minutes between 0 and 10000),
  budget_aed numeric(14,2) not null default 0 check (budget_aed between 0 and 1000000000),
  deliverables text not null default '' check (char_length(deliverables) <= 4000),
  acceptance text not null default '' check (char_length(acceptance) <= 4000),
  evidence text not null default '' check (char_length(evidence) <= 4000),
  agent text not null default '' check (char_length(agent) <= 40),
  approval text not null default 'Not required' check (approval in ('Not required','Pending','Approved','Rejected')),
  compliance text not null default 'Unreviewed' check (compliance in ('Unreviewed','Cleared','Blocked')),
  scores smallint[] not null default array[0,0,0,0,0,0]::smallint[]
    check (array_ndims(scores) = 1 and cardinality(scores) = 6 and array_position(scores,null) is null and 0 <= all(scores) and 5 >= all(scores)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, id),
  unique (workspace_id, id, kind),
  foreign key (workspace_id, mission_id, mission_kind) references public.entries(workspace_id,id,kind),
  foreign key (workspace_id, dependency_id) references public.entries(workspace_id,id),
  check ((mission_id is null or kind = 'task') and (dependency_id is null or (kind in ('mission','task') and dependency_id <> id))),
  check (due_on >= starts_on),
  check (case kind
    when 'mission' then status in ('Planned','In progress','Blocked','Completed')
    when 'task' then status in ('To do','In progress','Blocked','Completed')
    when 'note' then status in ('Inbox','Archived')
    when 'decision' then status in ('Proposed','Accepted','Superseded')
    when 'opportunity' then status in ('Discovered','Researching','Validated','Experiment proposed','Awaiting approval','Running','Evaluating','Approved','Rejected','Archived')
    else false end),
  check (kind <> 'opportunity' or status not in ('Running','Evaluating','Approved') or (compliance = 'Cleared' and approval = 'Approved'))
);
create index entries_workspace_kind_idx on public.entries(workspace_id, kind, created_at desc);
create index entries_mission_idx on public.entries(workspace_id, mission_id) where mission_id is not null;
create index entries_dependency_idx on public.entries(workspace_id, dependency_id) where dependency_id is not null;

create table public.sources (
  workspace_id uuid not null references public.workspaces(id) on delete restrict,
  key text not null,
  title text not null,
  state text not null check (state in ('Available', 'Awaiting PDF', 'Imported')),
  section text not null default '',
  primary key (workspace_id,key)
);

create table public.strategy_milestones (
  workspace_id uuid not null references public.workspaces(id) on delete restrict,
  id uuid not null default gen_random_uuid(),
  horizon integer not null check (horizon in (14,30,60,90)),
  day integer not null check (day between 1 and horizon),
  title text not null,
  verification text not null check (verification in ('Provisional','Verified','Conflict')),
  primary key (workspace_id,id),
  unique (workspace_id,horizon,day)
);

create table public.source_citations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  source_key text not null,
  page integer check(page > 0),
  section text,
  excerpt text not null check (length(btrim(excerpt)) > 0),
  original_terminology text not null,
  imported_at timestamptz not null default now(),
  verification text not null check (verification in ('Unverified', 'Verified', 'Conflict')),
  entry_id uuid,
  prospect_key text,
  milestone_id uuid,
  foreign key (workspace_id,milestone_id) references public.strategy_milestones(workspace_id,id),
  foreign key (workspace_id,source_key) references public.sources(workspace_id,key),
  foreign key (workspace_id,entry_id) references public.entries(workspace_id,id),
  check (page is not null or section is not null),
  check (num_nonnulls(entry_id, prospect_key, milestone_id) = 1)
);
create index source_citations_workspace_idx on public.source_citations(workspace_id,source_key);
create unique index milestone_citation_unique on public.source_citations(workspace_id,source_key,milestone_id,excerpt) where milestone_id is not null;
create unique index prospect_citation_unique on public.source_citations(workspace_id,source_key,prospect_key,section,excerpt) where prospect_key is not null;
create index source_citations_entry_idx on public.source_citations(workspace_id,entry_id) where entry_id is not null;

create table public.prospects (
  workspace_id uuid not null references public.workspaces(id) on delete restrict,
  key text not null,
  name text not null,
  language text,
  categories text[] not null,
  "references" text[] not null,
  verification text not null default 'Unverified prospect' check (verification = 'Unverified prospect'),
  notes text not null default '' check (char_length(notes) <= 4000),
  imported_at timestamptz not null default now(),
  primary key (workspace_id,key)
);
alter table public.source_citations add foreign key (workspace_id, prospect_key) references public.prospects(workspace_id,key);
create index source_citations_prospect_idx on public.source_citations(workspace_id,prospect_key) where prospect_key is not null;

create table public.integration_preferences (
  workspace_id uuid not null references public.workspaces(id) on delete restrict,
  provider text not null check (char_length(provider) between 1 and 120),
  enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (workspace_id,provider)
);

create table public.audit_events (
  id bigint generated always as identity primary key,
  workspace_id uuid not null references public.workspaces(id) on delete restrict,
  actor_id uuid,
  entity text not null,
  record_key text not null,
  operation text not null,
  old_status text,
  new_status text,
  old_approval text,
  new_approval text,
  old_compliance text,
  new_compliance text,
  occurred_at timestamptz not null default now()
);
create index audit_workspace_idx on public.audit_events(workspace_id, occurred_at desc);

create function private.role_for(target uuid) returns public.workspace_role
language sql stable security definer set search_path = ''
as $$
  select role from public.workspace_memberships
  where workspace_id = target and user_id = (select auth.uid());
$$;

create function private.can_read(target uuid) returns boolean
language sql stable security invoker set search_path = ''
as $$
  select coalesce(case
    when private.role_for(target) in ('Founder', 'Head of Marketing', 'Developer')
      then (select auth.jwt()->>'aal') = 'aal2'
    else private.role_for(target) is not null
  end, false);
$$;

create function private.can_write(target uuid, record_kind text) returns boolean
language sql stable security invoker set search_path = ''
as $$
  select private.can_read(target) and coalesce(case
    when private.role_for(target) in ('Founder','Head of Marketing') then true
    when record_kind = 'integration' then private.role_for(target) = 'Developer'
    when record_kind in ('mission','prospect','decision') then private.role_for(target) = 'Marketing Manager'
    when record_kind = 'opportunity' then private.role_for(target) in ('Marketing Manager','Analyst')
    when record_kind in ('task','note') then private.role_for(target) <> 'Read-only Viewer'
    else false
  end, false);
$$;

revoke execute on function private.role_for(uuid), private.can_read(uuid), private.can_write(uuid,text) from public;
grant execute on function private.role_for(uuid), private.can_read(uuid), private.can_write(uuid,text) to authenticated;

alter table public.workspaces enable row level security;
alter table public.workspace_memberships enable row level security;
alter table public.entries enable row level security;
alter table public.sources enable row level security;
alter table public.strategy_milestones enable row level security;
alter table public.source_citations enable row level security;
alter table public.prospects enable row level security;
alter table public.integration_preferences enable row level security;
alter table public.audit_events enable row level security;

revoke all on public.workspaces, public.workspace_memberships, public.entries, public.sources, public.strategy_milestones, public.source_citations,
  public.prospects, public.integration_preferences, public.audit_events from public, anon, authenticated;

grant select on public.workspaces, public.workspace_memberships, public.entries, public.sources, public.strategy_milestones, public.source_citations,
  public.prospects, public.integration_preferences, public.audit_events to authenticated;
grant insert (workspace_id, kind, title, summary, status, priority, owner, starts_on, due_on, mission_id, dependency_id, effort_minutes,
  budget_aed, deliverables, acceptance, evidence, agent, approval, compliance, scores) on public.entries to authenticated;
grant update (title, summary, status, priority, owner, starts_on, due_on, mission_id, dependency_id, effort_minutes,
  budget_aed, deliverables, acceptance, evidence, agent, approval, compliance, scores) on public.entries to authenticated;
grant delete on public.entries to authenticated;
grant update(notes) on public.prospects to authenticated;
grant insert(workspace_id,provider,enabled), update(enabled) on public.integration_preferences to authenticated;

create policy read_own_membership on public.workspace_memberships for select to authenticated using (user_id=(select auth.uid()));
create policy read_workspace_name on public.workspaces for select to authenticated using (private.role_for(id) is not null);
create policy read_entries on public.entries for select to authenticated using (private.can_read(workspace_id));
create policy insert_entries on public.entries for insert to authenticated with check (private.can_write(workspace_id,kind));
create policy update_entries on public.entries for update to authenticated using (private.can_write(workspace_id,kind)) with check (private.can_write(workspace_id,kind));
create policy delete_entries on public.entries for delete to authenticated using (
  private.can_write(workspace_id,kind) and private.role_for(workspace_id) in ('Founder','Head of Marketing','Marketing Manager')
);
create policy read_milestones on public.strategy_milestones for select to authenticated using (private.can_read(workspace_id));
create policy read_sources on public.sources for select to authenticated using (private.can_read(workspace_id));
create policy read_source_citations on public.source_citations for select to authenticated using (private.can_read(workspace_id));
create policy read_prospects on public.prospects for select to authenticated using (private.can_read(workspace_id));
create policy update_prospect_notes on public.prospects for update to authenticated
  using (private.can_write(workspace_id,'prospect')) with check (private.can_write(workspace_id,'prospect'));
create policy read_integration_preferences on public.integration_preferences for select to authenticated using (private.can_read(workspace_id));
create policy insert_integration_preferences on public.integration_preferences for insert to authenticated with check (private.can_write(workspace_id,'integration'));
create policy update_integration_preferences on public.integration_preferences for update to authenticated
  using (private.can_write(workspace_id,'integration')) with check (private.can_write(workspace_id,'integration'));
create policy read_audit on public.audit_events for select to authenticated using (private.can_read(workspace_id)
  and private.role_for(workspace_id) in ('Founder','Head of Marketing','Compliance Reviewer'));

create function private.prepare_entry() returns trigger language plpgsql security invoker set search_path = ''
as $$
declare
  previous_approval text := 'Not required';
  previous_compliance text := 'Unreviewed';
begin
  if tg_op = 'UPDATE' then
    previous_approval := old.approval;
    previous_compliance := old.compliance;
  end if;
  if (select auth.uid()) is not null then
    if new.approval is distinct from previous_approval and
       (new.approval in ('Approved','Rejected') or previous_approval in ('Approved','Rejected')) and
       private.role_for(new.workspace_id) not in ('Founder','Head of Marketing') then
      raise exception 'Only workspace leadership can record or change approval decisions.' using errcode='42501';
    end if;
    if new.compliance is distinct from previous_compliance and
       private.role_for(new.workspace_id) not in ('Founder','Head of Marketing') then
      raise exception 'Only workspace leadership can change compliance clearance.' using errcode='42501';
    end if;
  end if;
  if new.dependency_id is not null then
    if exists (with recursive chain as (
      select e.id, e.dependency_id from public.entries e where e.workspace_id=new.workspace_id and e.id=new.dependency_id
      union
      select e.id, e.dependency_id from public.entries e join chain c on c.dependency_id=e.id where e.workspace_id=new.workspace_id
    ) select 1 from chain where id=new.id) then
      raise exception 'A dependency cycle is not allowed.' using errcode='23514';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger prepare_entry before insert or update on public.entries for each row execute function private.prepare_entry();

create function private.touch() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger touch_preferences before update on public.integration_preferences for each row execute function private.touch();

create function private.audit_change() returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  before_row jsonb;
  after_row jsonb;
  row_data jsonb;
begin
  if tg_op <> 'INSERT' then before_row := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then after_row := to_jsonb(new); end if;
  row_data := coalesce(after_row,before_row);
  insert into public.audit_events(workspace_id,actor_id,entity,record_key,operation,old_status,new_status,old_approval,new_approval,old_compliance,new_compliance)
  values ((row_data->>'workspace_id')::uuid, (select auth.uid()), tg_table_name,
    coalesce(row_data->>'id',row_data->>'provider',row_data->>'key',row_data->>'user_id'), lower(tg_op),
    coalesce(before_row->>'status',before_row->>'enabled',before_row->>'role'),
    coalesce(after_row->>'status',after_row->>'enabled',after_row->>'role'),
    before_row->>'approval', after_row->>'approval', before_row->>'compliance', after_row->>'compliance');
  return null;
end;
$$;
revoke execute on function private.audit_change(), private.touch(), private.prepare_entry() from public;
create trigger audit_entries after insert or update or delete on public.entries for each row execute function private.audit_change();
create trigger audit_memberships after insert or update or delete on public.workspace_memberships for each row execute function private.audit_change();
create trigger audit_prospects after update on public.prospects for each row execute function private.audit_change();
create trigger audit_preferences after insert or update on public.integration_preferences for each row execute function private.audit_change();
