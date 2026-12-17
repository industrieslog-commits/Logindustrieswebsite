-- ALL PENDING MIGRATIONS in one file. Paste into Supabase -> SQL Editor and click Run, once.
-- Order: reviews, store operations, tagline/FAQs, stock status + add-ons, product video + add-on photo.

-- ===== 202611210001_product_reviews.sql =====
create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  order_item_id uuid not null references public.order_items(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  title text not null check (char_length(title) between 3 and 120),
  body text not null check (char_length(body) between 10 and 2000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint product_reviews_one_per_customer unique (product_id, user_id)
);

create index if not exists product_reviews_product_status_created_idx
  on public.product_reviews(product_id, status, created_at desc);
create index if not exists product_reviews_user_created_idx
  on public.product_reviews(user_id, created_at desc);
create index if not exists product_reviews_status_created_idx
  on public.product_reviews(status, created_at desc);

drop trigger if exists product_reviews_set_updated_at on public.product_reviews;
create trigger product_reviews_set_updated_at before update on public.product_reviews
for each row execute function public.set_updated_at();

alter table public.product_reviews enable row level security;

grant select on public.product_reviews to anon, authenticated;
grant all on public.product_reviews to service_role;

drop policy if exists product_reviews_public_read_approved on public.product_reviews;
create policy product_reviews_public_read_approved on public.product_reviews
for select using (status = 'approved');

drop policy if exists product_reviews_read_self_or_admin on public.product_reviews;
create policy product_reviews_read_self_or_admin on public.product_reviews
for select using (user_id = auth.uid() or public.is_admin());

notify pgrst, 'reload schema';

-- ===== 202611300001_store_operations.sql =====
-- Store operations: admin order notes, cancellation tracking, and contact enquiries.
-- Run this once in the Supabase SQL editor. The API keeps working without it,
-- but admin notes, "cancelled by customer" and the enquiry inbox need these objects.

alter table public.orders add column if not exists admin_note text;
alter table public.orders add column if not exists cancel_reason text;
alter table public.orders add column if not exists cancelled_by text
  check (cancelled_by is null or cancelled_by in ('customer', 'admin'));

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text,
  phone text,
  message text not null check (char_length(message) between 10 and 2000),
  product_slug text,
  status text not null default 'new' check (status in ('new', 'handled')),
  created_at timestamptz not null default now()
);

create index if not exists enquiries_status_created_idx on public.enquiries(status, created_at desc);

alter table public.enquiries enable row level security;
grant all on public.enquiries to service_role;

-- ===== 202612040001_product_tagline_faqs.sql =====
-- Optional supporting line under the product name, and per-product FAQs.
-- Run once in the Supabase SQL editor. Safe to run again.
alter table public.products add column if not exists tagline text;
alter table public.products add column if not exists faqs jsonb not null default '[]'::jsonb;
notify pgrst, 'reload schema';

-- ===== 202612040002_product_availability_addon.sql =====
-- Coming soon / sold out status and one optional paid add-on per product.
-- Run once in the Supabase SQL editor. Safe to run again.
alter table public.products add column if not exists availability text not null default 'available'
  check (availability in ('available', 'coming_soon', 'sold_out'));
alter table public.products add column if not exists addon_name text;
alter table public.products add column if not exists addon_price numeric(12, 2)
  check (addon_price is null or addon_price >= 0);

-- Orders charge the add-on from the database price and refuse unavailable products.
create or replace function public.place_order(
  p_user_id uuid,
  p_items jsonb,
  p_shipping_address jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid := gen_random_uuid();
  v_order_number text := 'LI-' || lpad(nextval('public.order_number_seq')::text, 6, '0');
  v_subtotal numeric(12, 2) := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_quantity integer;
  v_line_total numeric(12, 2);
  v_unit_price numeric(12, 2);
  v_name text;
begin
  if p_user_id is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Invalid order payload';
  end if;
  if p_shipping_address is null or jsonb_typeof(p_shipping_address) <> 'object' then
    raise exception 'Shipping address is required';
  end if;

  insert into public.orders (id, order_number, user_id, shipping_address)
  values (v_order_id, v_order_number, p_user_id, p_shipping_address);

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_quantity := (v_item ->> 'quantity')::integer;
    if v_quantity < 1 or v_quantity > 100 then raise exception 'Quantity must be between 1 and 100'; end if;

    select * into v_product
    from public.products
    where id = (v_item ->> 'product_id')::uuid and is_active
    for update;

    if not found then raise exception 'Product is unavailable'; end if;
    if v_product.availability <> 'available' then raise exception '% is not available to order', v_product.name; end if;
    if v_product.price is null then raise exception 'Product price requires confirmation'; end if;
    if v_product.stock is not null and v_product.stock < v_quantity then raise exception 'Insufficient stock for %', v_product.name; end if;

    v_unit_price := v_product.price;
    v_name := v_product.name;
    if coalesce((v_item ->> 'with_addon')::boolean, false) then
      if v_product.addon_name is null or v_product.addon_price is null then
        raise exception 'The selected option is no longer available for %', v_product.name;
      end if;
      v_unit_price := v_unit_price + v_product.addon_price;
      v_name := v_name || ' + ' || v_product.addon_name;
    end if;

    v_line_total := v_unit_price * v_quantity;
    v_subtotal := v_subtotal + v_line_total;

    insert into public.order_items (order_id, product_id, product_name, product_image, quantity, unit_price, line_total, stock_reserved)
    values (v_order_id, v_product.id, v_name, v_product.image_url, v_quantity, v_unit_price, v_line_total, v_product.stock is not null);

    if v_product.stock is not null then
      update public.products set stock = stock - v_quantity where id = v_product.id;
    end if;
  end loop;

  update public.orders set subtotal = v_subtotal, total = v_subtotal where id = v_order_id;

  return jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'status', 'pending',
    'payment_status', 'pending',
    'currency', 'INR',
    'subtotal', v_subtotal,
    'shipping_fee', 0,
    'total', v_subtotal
  );
end;
$$;

-- Cancelling returns stock for every line, including two lines of the same product.
create or replace function public.update_order_status(p_order_id uuid, p_status text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
begin
  if p_status not in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled') then
    raise exception 'Invalid order status';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'Order not found'; end if;
  if v_order.status = 'cancelled' and p_status <> 'cancelled' then
    raise exception 'Cancelled orders cannot be reopened';
  end if;
  if v_order.status = 'delivered' and p_status <> 'delivered' then
    raise exception 'Delivered orders cannot be moved to another status';
  end if;
  if v_order.status = 'pending' and p_status not in ('pending', 'confirmed', 'cancelled') then
    raise exception 'Pending orders can only be confirmed or cancelled';
  end if;
  if v_order.status = 'confirmed' and p_status not in ('confirmed', 'processing', 'cancelled') then
    raise exception 'Confirmed orders can only be processed or cancelled';
  end if;
  if v_order.status = 'processing' and p_status not in ('processing', 'shipped', 'cancelled') then
    raise exception 'Processing orders can only be shipped or cancelled';
  end if;
  if v_order.status = 'shipped' and p_status not in ('shipped', 'delivered', 'cancelled') then
    raise exception 'Shipped orders can only be delivered or cancelled';
  end if;

  if v_order.status <> 'cancelled' and p_status = 'cancelled' then
    update public.products p
    set stock = p.stock + oi.quantity
    from (
      select product_id, sum(quantity) as quantity
      from public.order_items
      where order_id = p_order_id and stock_reserved
      group by product_id
    ) oi
    where oi.product_id = p.id;
  end if;

  update public.orders set status = p_status where id = p_order_id;
  return jsonb_build_object(
    'id', v_order.id,
    'order_number', v_order.order_number,
    'status', p_status,
    'payment_status', v_order.payment_status,
    'currency', v_order.currency,
    'total', v_order.total
  );
end;
$$;

notify pgrst, 'reload schema';

-- ===== 202612060001_product_video_addon_details.sql =====
-- YouTube video per product, plus a photo and description for the optional add-on
-- (for example a phone and its cover). Run once in the Supabase SQL editor. Safe to run again.
alter table public.products add column if not exists video_url text;
alter table public.products add column if not exists addon_image text;
alter table public.products add column if not exists addon_description text;
notify pgrst, 'reload schema';

-- ===== 202612150001_admin_added_reviews.sql =====
-- Lets the admin add reviews by hand (no customer account or order behind them).
-- Run once in the Supabase SQL editor. Safe to run again.
alter table public.product_reviews add column if not exists reviewer_name text
  check (reviewer_name is null or char_length(reviewer_name) between 2 and 80);
alter table public.product_reviews alter column user_id drop not null;
alter table public.product_reviews alter column order_item_id drop not null;
alter table public.product_reviews drop constraint if exists product_reviews_has_author;
alter table public.product_reviews add constraint product_reviews_has_author
  check ((user_id is not null and order_item_id is not null) or reviewer_name is not null);
notify pgrst, 'reload schema';

-- ===== 202612170001_razorpay_payments.sql =====
alter table public.orders add column if not exists payment_method text not null default 'cod';
alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders add constraint orders_payment_method_check check (payment_method in ('cod', 'online'));
alter table public.orders add column if not exists razorpay_order_id text;
alter table public.orders add column if not exists razorpay_payment_id text;
create unique index if not exists orders_razorpay_order_id_key on public.orders(razorpay_order_id) where razorpay_order_id is not null;
notify pgrst, 'reload schema';
