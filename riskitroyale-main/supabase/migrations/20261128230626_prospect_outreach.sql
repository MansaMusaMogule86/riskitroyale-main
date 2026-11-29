create table public.prospect_outreach (
  workspace_id uuid not null,
  key text not null,
  channel text not null default 'email' check (channel in ('email','social')),
  destination text not null default '' check (length(destination) <= 800),
  source_url text not null default '' check (length(source_url) <= 800),
  basis text not null default '' check (length(basis) <= 500),
  subject text not null default '' check (length(subject) <= 180 and subject !~ '[\r\n]'),
  body text not null default '' check (length(body) <= 2000),
  status text not null check (status in ('Draft','Approved','Contacted','Do not contact')),
  revision integer not null default 1,
  primary key (workspace_id, key),
  foreign key (workspace_id,key) references public.prospects(workspace_id,key) on delete restrict,
  check (status = 'Do not contact' or (
    length(btrim(body)) > 0 and length(btrim(basis)) > 0
    and source_url ~ '^https://[^/@?#]+\.[^/@?#]+([/?#]|$)' and source_url !~ '[[:space:]\\]'
    and case channel
      when 'email' then length(destination) <= 254 and destination ~ '^[^@[:space:]?,;&]+@[^@[:space:]?,;&]+\.[^@[:space:]?,;&]+$' and length(btrim(subject)) > 0
      else destination ~ '^https://[^/@?#]+\.[^/@?#]+([/?]|$)' and destination !~ '[[:space:]\\#]'
    end))
);

create unique index prospect_outreach_destination_unique
  on public.prospect_outreach(workspace_id,channel,lower(btrim(destination))) where destination <> '';

alter table public.prospect_outreach enable row level security;
revoke all on public.prospect_outreach from public, anon, authenticated;
grant select on public.prospect_outreach to authenticated;
grant insert(workspace_id,key,channel,destination,source_url,basis,subject,body,status) on public.prospect_outreach to authenticated;
grant update(channel,destination,source_url,basis,subject,body,status) on public.prospect_outreach to authenticated;

create policy outreach_read on public.prospect_outreach for select to authenticated
  using (private.can_write(workspace_id,'prospect'));
create policy outreach_insert on public.prospect_outreach for insert to authenticated
  with check (private.can_write(workspace_id,'prospect'));
create policy outreach_update on public.prospect_outreach for update to authenticated
  using (private.can_write(workspace_id,'prospect')) with check (private.can_write(workspace_id,'prospect'));

create function private.prepare_outreach() returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.status in ('Draft','Do not contact') then return new; end if;
  elsif old.status in ('Draft', 'Approved', 'Contacted') and (
    (new.status = 'Draft' and old.status in ('Draft','Approved')) or
    (row(new.channel,new.destination,new.source_url,new.basis,new.subject,new.body) is not distinct from
     row(old.channel,old.destination,old.source_url,old.basis,old.subject,old.body) and (
      new.status = 'Do not contact' or
      (old.status = 'Draft' and new.status = 'Approved' and private.role_for(new.workspace_id) in ('Founder','Head of Marketing')) or
      (old.status = 'Approved' and new.status = 'Contacted')
    ))
  ) then
    new.revision := old.revision + 1;
    return new;
  end if;
  raise exception 'This outreach transition is not allowed.' using errcode = '42501';
end;
$$;
revoke execute on function private.prepare_outreach() from public;
create trigger prepare_outreach before insert or update on public.prospect_outreach
  for each row execute function private.prepare_outreach();
create trigger audit_outreach after insert or update on public.prospect_outreach
  for each row execute function private.audit_change();
