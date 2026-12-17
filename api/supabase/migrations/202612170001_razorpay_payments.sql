-- Online payments with Razorpay, alongside cash on delivery.
-- Run once in the Supabase SQL editor. Safe to run again.
alter table public.orders add column if not exists payment_method text not null default 'cod';
alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders add constraint orders_payment_method_check check (payment_method in ('cod', 'online'));
alter table public.orders add column if not exists razorpay_order_id text;
alter table public.orders add column if not exists razorpay_payment_id text;
create unique index if not exists orders_razorpay_order_id_key on public.orders(razorpay_order_id) where razorpay_order_id is not null;
notify pgrst, 'reload schema';
