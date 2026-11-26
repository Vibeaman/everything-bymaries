-- Categories and products added from /admin. The built-in catalog stays in the code
-- (src/lib/catalog.ts); these tables hold what the owner adds on top of it.
-- Run after 20260101000000_product_photo_sets.sql.

create table if not exists public.catalog_categories (
  slug       text primary key,
  name       text not null,
  tagline    text not null default '',
  uses_sizes boolean not null default false,   -- show the shoe-size picker for products in this category
  created_at timestamptz not null default now()
);

create table if not exists public.catalog_products (
  id          text primary key,                -- used in the address: /product/<id>
  name        text not null,
  category    text not null,                   -- a built-in or catalog_categories slug
  description text not null default '',
  tags        text[] not null default '{}',    -- any of: new, best, gift
  created_at  timestamptz not null default now()
);

create index if not exists catalog_products_category_idx on public.catalog_products (category);

alter table public.catalog_categories enable row level security;
alter table public.catalog_products enable row level security;

-- Shoppers (anonymous) may read. No insert/update/delete policies: writes come from the server
-- using the service-role key, which bypasses row-level security.
drop policy if exists "Public can read catalog categories" on public.catalog_categories;
create policy "Public can read catalog categories" on public.catalog_categories for select using (true);

drop policy if exists "Public can read catalog products" on public.catalog_products;
create policy "Public can read catalog products" on public.catalog_products for select using (true);
