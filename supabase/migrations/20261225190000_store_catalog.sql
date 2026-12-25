create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null check (jsonb_typeof(name) = 'object'),
  notes jsonb not null check (jsonb_typeof(notes) = 'object'),
  price_mad numeric(10, 2) not null check (price_mad > 0),
  color text not null default '#bd8d5c' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.products enable row level security;

create or replace function public.is_store_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_store_admin() from public;
grant execute on function public.is_store_admin() to anon, authenticated;

create policy "Admins can read their own membership"
  on public.admin_users for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Anyone can read active products"
  on public.products for select to anon, authenticated
  using (is_active);

create policy "Admins can read all products"
  on public.products for select to authenticated
  using (public.is_store_admin());

create policy "Admins can add products"
  on public.products for insert to authenticated
  with check (public.is_store_admin());

create policy "Admins can update products"
  on public.products for update to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

create policy "Admins can delete products"
  on public.products for delete to authenticated
  using (public.is_store_admin());

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.admin_users to authenticated;

do $$
begin
  alter publication supabase_realtime add table public.products;
exception
  when duplicate_object then null;
end;
$$;

insert into public.products (id, name, notes, price_mad, color)
values
  (
    '00000000-0000-4000-8000-000000000001',
    '{"en":"Amber No. 01","fr":"Ambre N° 01","ar":"عنبر رقم 01"}',
    '{"en":"Warm amber · vanilla · sandalwood","fr":"Ambre chaud · vanille · santal","ar":"عنبر دافئ · فانيليا · خشب الصندل"}',
    249,
    '#bd8d5c'
  ),
  (
    '00000000-0000-4000-8000-000000000002',
    '{"en":"Rose No. 02","fr":"Rose N° 02","ar":"ورد رقم 02"}',
    '{"en":"Damask rose · musk · soft woods","fr":"Rose de Damas · musc · bois doux","ar":"ورد دمشقي · مسك · أخشاب ناعمة"}',
    299,
    '#bb7773'
  ),
  (
    '00000000-0000-4000-8000-000000000003',
    '{"en":"Oud No. 03","fr":"Oud N° 03","ar":"عود رقم 03"}',
    '{"en":"Smoky oud · spice · incense","fr":"Oud fumé · épices · encens","ar":"عود مدخن · توابل · بخور"}',
    349,
    '#8b684d'
  ),
  (
    '00000000-0000-4000-8000-000000000004',
    '{"en":"Citrus No. 04","fr":"Agrumes N° 04","ar":"حمضيات رقم 04"}',
    '{"en":"Bergamot · neroli · fresh musk","fr":"Bergamote · néroli · musc frais","ar":"برغموت · نيرولي · مسك منعش"}',
    229,
    '#c4a45f'
  )
on conflict (id) do nothing;
