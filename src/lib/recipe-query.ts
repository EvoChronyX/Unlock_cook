export const RECIPE_SELECT = `
  id, title, title_original, description, language, category, image_url,
  audio_url, original_transcript, prep_time, cook_time, servings, tips, created_at,
  profiles!recipes_user_id_fkey(display_name, avatar_url),
  ingredients(id, name, quantity, unit, note, audio_url, display_order),
  recipe_steps(step_number, instruction, duration, tip),
  reviews(id, rating, review_text, language, created_at, profiles(display_name, avatar_url)),
  cooking_sessions(id),
  analytics_events(event_type)
`
