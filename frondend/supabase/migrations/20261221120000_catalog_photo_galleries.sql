-- The existing image column remains the cover. Gallery order is user-defined.
alter table public.shop_products
  add column if not exists gallery jsonb not null default '[]'::jsonb;

alter table public.rental_items
  add column if not exists gallery jsonb not null default '[]'::jsonb;
