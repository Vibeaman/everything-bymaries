-- Product pictures and descriptions managed from /admin.
-- Run in the Supabase SQL editor, or with `supabase db push`.

create table if not exists public.product_photo_sets (
  product_id  text primary key,
  photos      jsonb not null default '[]'::jsonb,
  description text,
  updated_at  timestamptz not null default now()
);

alter table public.product_photo_sets enable row level security;

-- Shoppers (anonymous) may read. There are deliberately no insert/update/delete policies:
-- all writes come from the server using the service-role key, which bypasses RLS.
drop policy if exists "Public can read product photo sets" on public.product_photo_sets;
create policy "Public can read product photo sets"
  on public.product_photo_sets for select
  using (true);

-- Private bucket for uploaded pictures. Uploads use one-time signed links from the server and
-- the shop shows pictures through short-lived signed URLs, so no storage policies are needed.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-pictures', 'product-pictures', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
