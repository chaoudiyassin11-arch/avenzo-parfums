create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;

revoke all on schema private from public, anon, authenticated;

create table if not exists private.catalog_automation_keys (
  key_name text primary key check (key_name = 'default'),
  token_hash text not null,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table private.catalog_automation_keys enable row level security;
revoke all on private.catalog_automation_keys from public, anon, authenticated;

create or replace function public.automation_upsert_product(
  p_token text,
  p_product jsonb
)
returns public.products
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_language text;
  v_price numeric(10, 2);
  v_color text;
  v_image_url text;
  v_is_active boolean;
  v_saved public.products;
begin
  if p_token is null or not exists (
    select 1
    from private.catalog_automation_keys as automation_key
    where automation_key.key_name = 'default'
      and automation_key.active
      and automation_key.token_hash = encode(
        extensions.digest(convert_to(p_token, 'UTF8'), 'sha256'),
        'hex'
      )
  ) then
    raise exception 'Catalog automation is not authorized' using errcode = '42501';
  end if;

  if p_product is null or jsonb_typeof(p_product) <> 'object' then
    raise exception 'Product must be a JSON object' using errcode = '22023';
  end if;

  for v_language in select unnest(array['en', 'fr', 'ar']) loop
    if jsonb_typeof(p_product->'name') <> 'object'
      or pg_catalog.btrim(coalesce(p_product->'name'->>v_language, '')) = ''
      or jsonb_typeof(p_product->'notes') <> 'object'
      or pg_catalog.btrim(coalesce(p_product->'notes'->>v_language, '')) = '' then
      raise exception 'Product name and notes are required in English, French, and Arabic'
        using errcode = '22023';
    end if;
  end loop;

  v_price := (p_product->>'price_mad')::numeric;
  if v_price <= 0 then
    raise exception 'Product price must be greater than zero' using errcode = '22023';
  end if;

  v_color := coalesce(p_product->>'color', '#bd8d5c');
  if v_color !~ '^#[0-9A-Fa-f]{6}$' then
    raise exception 'Product color must be a six-digit hex color' using errcode = '22023';
  end if;

  v_image_url := nullif(pg_catalog.btrim(p_product->>'image_url'), '');
  if v_image_url is not null and v_image_url !~ '^https?://[^[:space:]]+$' then
    raise exception 'Product image URL must use HTTP or HTTPS' using errcode = '22023';
  end if;

  v_is_active := coalesce((p_product->>'is_active')::boolean, true);
  v_id := nullif(p_product->>'id', '')::uuid;

  insert into public.products as stored_product (
    id,
    name,
    notes,
    price_mad,
    color,
    image_url,
    is_active,
    updated_at
  )
  values (
    coalesce(v_id, gen_random_uuid()),
    p_product->'name',
    p_product->'notes',
    v_price,
    v_color,
    v_image_url,
    v_is_active,
    now()
  )
  on conflict (id) do update set
    name = excluded.name,
    notes = excluded.notes,
    price_mad = excluded.price_mad,
    color = excluded.color,
    image_url = excluded.image_url,
    is_active = excluded.is_active,
    updated_at = now()
  returning stored_product.* into v_saved;

  return v_saved;
end;
$$;

create or replace function public.automation_delete_product(
  p_token text,
  p_product_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_token is null or not exists (
    select 1
    from private.catalog_automation_keys as automation_key
    where automation_key.key_name = 'default'
      and automation_key.active
      and automation_key.token_hash = encode(
        extensions.digest(convert_to(p_token, 'UTF8'), 'sha256'),
        'hex'
      )
  ) then
    raise exception 'Catalog automation is not authorized' using errcode = '42501';
  end if;

  delete from public.products where id = p_product_id;
  return found;
end;
$$;

create or replace function public.automation_list_products(p_token text)
returns setof public.products
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_token is null or not exists (
    select 1
    from private.catalog_automation_keys as automation_key
    where automation_key.key_name = 'default'
      and automation_key.active
      and automation_key.token_hash = encode(
        extensions.digest(convert_to(p_token, 'UTF8'), 'sha256'),
        'hex'
      )
  ) then
    raise exception 'Catalog automation is not authorized' using errcode = '42501';
  end if;

  return query
    select product.*
    from public.products as product
    order by product.created_at, product.id;
end;
$$;

revoke all on function public.automation_upsert_product(text, jsonb) from public;
revoke all on function public.automation_delete_product(text, uuid) from public;
revoke all on function public.automation_list_products(text) from public;
grant execute on function public.automation_upsert_product(text, jsonb) to anon, authenticated;
grant execute on function public.automation_delete_product(text, uuid) to anon, authenticated;
grant execute on function public.automation_list_products(text) to anon, authenticated;
