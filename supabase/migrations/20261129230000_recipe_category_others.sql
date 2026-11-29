update public.recipes
set category = 'Others'
where length(btrim(category)) = 0;

alter table public.recipes
  alter column category set default 'Others';

alter table public.recipes
  add constraint recipes_category_not_blank
  check (length(btrim(category)) > 0);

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
    coalesce(nullif(btrim(payload ->> 'category'), ''), 'Others'),
    nullif(payload ->> 'prep_time', '')::integer,
    nullif(payload ->> 'cook_time', '')::integer,
    nullif(payload ->> 'servings', '')::integer,
    array(select jsonb_array_elements_text(coalesce(payload -> 'tips', '[]'::jsonb))),
    'published'
  )
  returning id into created_recipe_id;

  insert into public.ingredients (recipe_id, name, quantity, unit, note, display_order)
  select created_recipe_id,
         ingredient ->> 'name',
         nullif(ingredient ->> 'quantity', ''),
         nullif(ingredient ->> 'unit', ''),
         nullif(ingredient ->> 'note', ''),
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
