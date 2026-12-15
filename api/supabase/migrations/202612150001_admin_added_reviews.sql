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
