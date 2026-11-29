-- جدولي: الصقي الملف ده كله في Supabase > SQL Editor > Run
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text, phone text unique,
  is_admin boolean not null default false,
  created_at timestamptz not null default now());

create table public.products (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('pdf','course')),
  name text not null, description text,
  price numeric not null check (price >= 0), was_price numeric,
  badge text, featured boolean not null default false,
  image_url text, active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now());

-- رابط التحميل/الدخول: مش بيظهر غير للأدمن وللعميلة اللي طلبها اتأكد
create table public.product_secrets (
  product_id uuid primary key references public.products on delete cascade,
  delivery_url text);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  product_id uuid not null references public.products,
  price numeric, status text not null default 'pending'
    check (status in ('pending','confirmed','rejected')),
  created_at timestamptz not null default now());
create unique index one_open_order on public.orders (user_id, product_id)
  where status in ('pending','confirmed');

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_secrets enable row level security;
alter table public.orders enable row level security;

create function public.is_admin() returns boolean
language sql security definer set search_path = public stable as
$$ select coalesce((select is_admin from public.profiles where id = auth.uid()), false) $$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- السعر بيتسجل من الداتا بيس مش من المتصفح
create function public.set_order_price() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.price := (select price from public.products where id = new.product_id);
  return new;
end $$;
create trigger order_price before insert on public.orders
  for each row execute function public.set_order_price();

-- الصلاحيات (RLS بتقيّدها بعد كده)
grant usage on schema public to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant select on public.products to anon;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.products, public.product_secrets to authenticated;
grant select, insert, update on public.orders to authenticated;

create policy "profiles read" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy "profiles admin update" on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "products public read" on public.products for select to anon, authenticated
  using (active or public.is_admin());
create policy "products admin write" on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "secrets buyers read" on public.product_secrets for select to authenticated
  using (public.is_admin() or exists (select 1 from public.orders o
    where o.product_id = product_secrets.product_id and o.user_id = auth.uid() and o.status = 'confirmed'));
create policy "secrets admin write" on public.product_secrets for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "orders read" on public.orders for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "orders create own" on public.orders for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending');
create policy "orders admin update" on public.orders for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- صور المنتجات (عامة للقراءة، الرفع للأدمن بس)
insert into storage.buckets (id, name, public) values ('product-images','product-images', true)
  on conflict (id) do nothing;
create policy "images admin write" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());
create policy "images admin update" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

-- بعد ما تعملي حسابك على الموقع، شغّلي السطر ده برقمك عشان تبقي أدمن:
-- update public.profiles set is_admin = true where phone = '01XXXXXXXXX';
