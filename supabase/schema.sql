-- Supabase SQL Editor'da bir kez çalıştırın.
create extension if not exists pgcrypto;

create table if not exists app_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

insert into app_users (username, password_hash)
values ('admin', crypt('asdeyapi1234', gen_salt('bf')))
on conflict (username) do nothing;

create or replace function check_login(username_input text, password_input text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from app_users
    where username = username_input
      and password_hash = crypt(password_input, password_hash)
  );
$$;

alter table app_users enable row level security;
revoke all on table app_users from anon, authenticated;
grant execute on function check_login(text, text) to anon, authenticated;

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  ad_soyad text not null,
  telefon text not null default '',
  adres text not null default '',
  notlar text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  musteri_id uuid not null references customers(id),
  musteri_ad text not null,
  telefon text not null default '',
  adres text not null default '',
  is_tipi text not null default 'Belirtilmedi',
  toplam_tutar numeric(12,2) not null check (toplam_tutar >= 0),
  alinan_kapora numeric(12,2) not null default 0,
  odenen_toplam numeric(12,2) not null default 0,
  kalan_tutar numeric(12,2) not null default 0,
  durum text not null default 'devam_ediyor' check (durum in ('devam_ediyor','tamamlandi','tahsil_edildi','iptal')),
  is_tarihi date not null,
  notlar text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  is_id uuid not null references jobs(id) on delete cascade,
  musteri_ad text not null,
  tutar numeric(12,2) not null check (tutar > 0),
  tarih date not null,
  aciklama text not null default '',
  created_at timestamptz not null default now()
);

create or replace function add_payment(payment_row jsonb)
returns jobs
language plpgsql
security definer
as $$
declare
  target jobs;
begin
  select * into target from jobs where id = (payment_row->>'is_id')::uuid for update;
  if target.id is null then raise exception 'İş bulunamadı'; end if;
  if (payment_row->>'tutar')::numeric > target.kalan_tutar then raise exception 'Ödeme kalan tutardan fazla olamaz'; end if;
  insert into payments (id, is_id, musteri_ad, tutar, tarih, aciklama, created_at)
  values ((payment_row->>'id')::uuid, target.id, payment_row->>'musteri_ad', (payment_row->>'tutar')::numeric, (payment_row->>'tarih')::date, coalesce(payment_row->>'aciklama',''), (payment_row->>'created_at')::timestamptz);
  update jobs set
    odenen_toplam = odenen_toplam + (payment_row->>'tutar')::numeric,
    kalan_tutar = greatest(0, toplam_tutar - (odenen_toplam + (payment_row->>'tutar')::numeric)),
    durum = case when toplam_tutar - (odenen_toplam + (payment_row->>'tutar')::numeric) <= 0 then 'tahsil_edildi' else durum end
  where id = target.id returning * into target;
  return target;
end;
$$;

-- Yalnızca iki kullanıcılı kapalı kullanım için başlangıç politikası.
alter table customers enable row level security;
alter table jobs enable row level security;
alter table payments enable row level security;
create policy "anon customers" on customers for all to anon using (true) with check (true);
create policy "anon jobs" on jobs for all to anon using (true) with check (true);
create policy "anon payments" on payments for all to anon using (true) with check (true);
