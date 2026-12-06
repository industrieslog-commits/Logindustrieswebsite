-- YouTube video per product, plus a photo and description for the optional add-on
-- (for example a phone and its cover). Run once in the Supabase SQL editor. Safe to run again.
alter table public.products add column if not exists video_url text;
alter table public.products add column if not exists addon_image text;
alter table public.products add column if not exists addon_description text;
notify pgrst, 'reload schema';
