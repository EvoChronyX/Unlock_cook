create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  preferred_language text not null default 'en'
    check (preferred_language in ('en', 'hi', 'ta')),
  is_cook boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  title_original text,
  description text not null default '',
  language text not null check (language in ('en', 'hi', 'ta')),
  original_transcript text not null,
  audio_url text,
  image_url text,
  category text not null default 'Others',
  prep_time integer check (prep_time is null or prep_time >= 0),
  cook_time integer check (cook_time is null or cook_time >= 0),
  servings integer check (servings is null or servings > 0),
  tips text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  name text not null,
  quantity text,
  unit text,
  note text,
  audio_url text,
  display_order integer not null default 0
);

create table public.recipe_steps (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  step_number integer not null check (step_number > 0),
  instruction text not null,
  duration text,
  tip text,
  unique (recipe_id, step_number)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  review_text text not null,
  language text not null default 'en' check (language in ('en', 'hi', 'ta')),
  created_at timestamptz not null default now(),
  unique (recipe_id, user_id)
);

create table public.cooking_sessions (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (recipe_id, user_id)
);

create table public.saved_recipes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

create table public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  event_type text not null check (event_type in ('view', 'share')),
  request_id uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now()
);

create index recipes_publication_idx on public.recipes (status, created_at desc);
create index recipes_language_idx on public.recipes (language);
create index recipes_category_idx on public.recipes (category);
create index recipes_user_idx on public.recipes (user_id);
create index ingredients_recipe_order_idx on public.ingredients (recipe_id, display_order);
create index recipe_steps_recipe_order_idx on public.recipe_steps (recipe_id, step_number);
create index reviews_recipe_idx on public.reviews (recipe_id, created_at desc);
create index cooking_sessions_recipe_idx on public.cooking_sessions (recipe_id);
create index analytics_events_recipe_type_idx on public.analytics_events (recipe_id, event_type, created_at);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger recipes_set_updated_at
before update on public.recipes
for each row execute function public.set_updated_at();

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger auth_user_created_profile
after insert on auth.users
for each row execute function public.create_profile_for_new_user();

insert into public.profiles (id, display_name, avatar_url)
select
  id,
  coalesce(raw_user_meta_data ->> 'full_name', raw_user_meta_data ->> 'name', ''),
  raw_user_meta_data ->> 'avatar_url'
from auth.users
on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.recipes enable row level security;
alter table public.ingredients enable row level security;
alter table public.recipe_steps enable row level security;
alter table public.reviews enable row level security;
alter table public.cooking_sessions enable row level security;
alter table public.saved_recipes enable row level security;
alter table public.analytics_events enable row level security;

create policy "Profiles are publicly readable"
on public.profiles for select using (true);

create policy "Published recipes are publicly readable"
on public.recipes for select
using (status = 'published' or (select auth.uid()) = user_id);

create policy "Authenticated cooks create recipes"
on public.recipes for insert to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.profiles
    where profiles.id = (select auth.uid()) and profiles.is_cook
  )
);

create policy "Owners update recipes"
on public.recipes for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Owners delete recipes"
on public.recipes for delete to authenticated
using ((select auth.uid()) = user_id);

create policy "Ingredients follow recipe visibility"
on public.ingredients for select
using (exists (
  select 1 from public.recipes
  where recipes.id = ingredients.recipe_id
    and (recipes.status = 'published' or recipes.user_id = (select auth.uid()))
));

create policy "Owners manage ingredients"
on public.ingredients for all to authenticated
using (exists (
  select 1 from public.recipes
  where recipes.id = ingredients.recipe_id and recipes.user_id = (select auth.uid())
))
with check (exists (
  select 1 from public.recipes
  where recipes.id = ingredients.recipe_id and recipes.user_id = (select auth.uid())
));

create policy "Steps follow recipe visibility"
on public.recipe_steps for select
using (exists (
  select 1 from public.recipes
  where recipes.id = recipe_steps.recipe_id
    and (recipes.status = 'published' or recipes.user_id = (select auth.uid()))
));

create policy "Owners manage recipe steps"
on public.recipe_steps for all to authenticated
using (exists (
  select 1 from public.recipes
  where recipes.id = recipe_steps.recipe_id and recipes.user_id = (select auth.uid())
))
with check (exists (
  select 1 from public.recipes
  where recipes.id = recipe_steps.recipe_id and recipes.user_id = (select auth.uid())
));

create policy "Reviews are publicly readable"
on public.reviews for select
using (
  exists (
    select 1 from public.recipes
    where recipes.id = reviews.recipe_id
      and (recipes.status = 'published' or recipes.user_id = (select auth.uid()))
  )
);

create policy "Authenticated users create their own reviews"
on public.reviews for insert to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.recipes
    where recipes.id = reviews.recipe_id and recipes.status = 'published'
  )
);

create policy "Users update their own reviews"
on public.reviews for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users delete their own reviews"
on public.reviews for delete to authenticated
using ((select auth.uid()) = user_id);

create or replace function public.become_cook()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  update public.profiles
  set is_cook = true
  where id = auth.uid();

  if not found then
    raise exception 'Profile not found';
  end if;

  return true;
end;
$$;

revoke all on function public.become_cook() from public;
grant execute on function public.become_cook() to authenticated;

create or replace function public.publish_recipe(payload jsonb)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  created_recipe_id uuid;
begin
  if auth.uid() is null or not exists (
    select 1 from public.profiles
    where id = auth.uid() and is_cook
  ) then
    raise exception 'Chef account required';
  end if;

  insert into public.recipes (
    id, user_id, title, title_original, description, language, original_transcript,
    audio_url, image_url, category, prep_time, cook_time, servings, tips, status
  )
  values (
    coalesce(nullif(payload ->> 'id', '')::uuid, gen_random_uuid()),
    auth.uid(),
    payload ->> 'title',
    nullif(payload ->> 'title_original', ''),
    coalesce(payload ->> 'description', ''),
    payload ->> 'language',
    payload ->> 'original_transcript',
    nullif(payload ->> 'audio_url', ''),
    nullif(payload ->> 'image_url', ''),
    coalesce(payload ->> 'category', 'Others'),
    nullif(payload ->> 'prep_time', '')::integer,
    nullif(payload ->> 'cook_time', '')::integer,
    nullif(payload ->> 'servings', '')::integer,
    array(select jsonb_array_elements_text(coalesce(payload -> 'tips', '[]'::jsonb))),
    'published'
  )
  returning id into created_recipe_id;

  insert into public.ingredients (recipe_id, name, quantity, unit, note, audio_url, display_order)
  select created_recipe_id,
         ingredient ->> 'name',
         nullif(ingredient ->> 'quantity', ''),
         nullif(ingredient ->> 'unit', ''),
         nullif(ingredient ->> 'note', ''),
         nullif(ingredient ->> 'audio_url', ''),
         coalesce((ingredient ->> 'display_order')::integer, ordinal - 1)
  from jsonb_array_elements(coalesce(payload -> 'ingredients', '[]'::jsonb))
       with ordinality as items(ingredient, ordinal);

  insert into public.recipe_steps (recipe_id, step_number, instruction, duration, tip)
  select created_recipe_id,
         coalesce((step ->> 'step_number')::integer, ordinal::integer),
         step ->> 'instruction',
         nullif(step ->> 'duration', ''),
         nullif(step ->> 'tip', '')
  from jsonb_array_elements(coalesce(payload -> 'steps', '[]'::jsonb))
       with ordinality as items(step, ordinal);

  return created_recipe_id;
end;
$$;

revoke all on function public.publish_recipe(jsonb) from public;
grant execute on function public.publish_recipe(jsonb) to authenticated;

create or replace function public.submit_recipe_review(
  target_recipe_id uuid,
  review_rating integer,
  review_body text,
  review_language text
)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  saved_review public.reviews;
  completed_at_value timestamptz;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  insert into public.reviews (recipe_id, user_id, rating, review_text, language)
  select target_recipe_id, auth.uid(), review_rating, review_body, review_language
  where exists (
    select 1 from public.recipes
    where id = target_recipe_id and status = 'published'
  )
  on conflict (recipe_id, user_id)
  do update set
    rating = excluded.rating,
    review_text = excluded.review_text,
    language = excluded.language
  returning * into saved_review;

  if saved_review.id is null then
    raise exception 'Published recipe not found';
  end if;

  select completed_at into completed_at_value
  from public.cooking_sessions
  where recipe_id = target_recipe_id and user_id = auth.uid();

  return jsonb_build_object(
    'review', to_jsonb(saved_review),
    'completed_at', completed_at_value
  );
end;
$$;

revoke all on function public.submit_recipe_review(uuid, integer, text, text) from public;
grant execute on function public.submit_recipe_review(uuid, integer, text, text) to authenticated;

create or replace function public.complete_cooking_session(target_recipe_id uuid)
returns timestamptz
language plpgsql
set search_path = ''
as $$
declare
  completed_at_value timestamptz;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1 from public.recipes
    where id = target_recipe_id and status = 'published'
  ) then
    raise exception 'Published recipe not found';
  end if;

  insert into public.cooking_sessions (recipe_id, user_id)
  values (target_recipe_id, auth.uid())
  on conflict (recipe_id, user_id) do nothing;

  select completed_at into completed_at_value
  from public.cooking_sessions
  where recipe_id = target_recipe_id and user_id = auth.uid();

  return completed_at_value;
end;
$$;

revoke all on function public.complete_cooking_session(uuid) from public;
grant execute on function public.complete_cooking_session(uuid) to authenticated;

create policy "Users read their own cooking sessions"
on public.cooking_sessions for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users create their own cooking sessions"
on public.cooking_sessions for insert to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.recipes
    where recipes.id = cooking_sessions.recipe_id and recipes.status = 'published'
  )
);

create policy "Users read their saved recipes"
on public.saved_recipes for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users save published recipes"
on public.saved_recipes for insert to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.recipes
    where recipes.id = saved_recipes.recipe_id and recipes.status = 'published'
  )
);

create policy "Users remove their saved recipes"
on public.saved_recipes for delete to authenticated
using ((select auth.uid()) = user_id);

create policy "Owners read their recipe analytics"
on public.analytics_events for select to authenticated
using (exists (
  select 1 from public.recipes
  where recipes.id = analytics_events.recipe_id
    and recipes.user_id = (select auth.uid())
));

create policy "Visitors record recipe views and shares"
on public.analytics_events for insert
with check (
  (user_id is null or user_id = (select auth.uid()))
  and exists (
    select 1 from public.recipes
    where recipes.id = analytics_events.recipe_id and recipes.status = 'published'
  )
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('recipe-audio', 'recipe-audio', true, 20971520, array['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/ogg', 'audio/wav']),
  ('recipe-images', 'recipe-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Published recipe media is publicly readable"
on storage.objects for select
using (bucket_id in ('recipe-audio', 'recipe-images'));

create policy "Authenticated users upload to their own media folder"
on storage.objects for insert to authenticated
with check (
  bucket_id in ('recipe-audio', 'recipe-images')
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users update their own media"
on storage.objects for update to authenticated
using (
  bucket_id in ('recipe-audio', 'recipe-images')
  and owner_id = (select auth.uid())::text
)
with check (
  bucket_id in ('recipe-audio', 'recipe-images')
  and owner_id = (select auth.uid())::text
);

create policy "Users delete their own media"
on storage.objects for delete to authenticated
using (
  bucket_id in ('recipe-audio', 'recipe-images')
  and owner_id = (select auth.uid())::text
);
