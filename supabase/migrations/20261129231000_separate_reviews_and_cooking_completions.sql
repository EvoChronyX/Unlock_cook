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
