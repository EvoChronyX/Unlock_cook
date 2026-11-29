export const RECIPE_CATEGORIES = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snacks',
  'Others',
] as const

export type RecipeCategory = (typeof RECIPE_CATEGORIES)[number]

export function resolveCategoryFromSpeech(transcript: string): RecipeCategory {
  const spoken = transcript.toLocaleLowerCase().trim()

  if (/\b(breakfast)\b|காலை உணவு|नाश्ता/.test(spoken)) return 'Breakfast'
  if (/\b(lunch)\b|மதிய உணவு|दोपहर का खाना/.test(spoken)) return 'Lunch'
  if (/\b(dinner)\b|இரவு உணவு|रात का खाना/.test(spoken)) return 'Dinner'
  if (/\b(snacks?)\b|சிற்றுண்டி|जलपान/.test(spoken)) return 'Snacks'
  if (/\b(others?|other)\b|மற்றவை|अन्य/.test(spoken)) return 'Others'

  return 'Others'
}
