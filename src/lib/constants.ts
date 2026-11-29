// Supported languages in the app
export const SUPPORTED_LANGUAGES = [
  { code: 'all', label: 'All', nativeLabel: 'All' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
] as const

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number]['code']

// Recipe categories
export const RECIPE_CATEGORIES = [
  'All',
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snacks',
  'Traditional',
] as const

export type RecipeCategory = (typeof RECIPE_CATEGORIES)[number]

export interface IngredientItem {
  id: string
  name: string
  quantity: string
  unit?: string
  note?: string
  audioSampleUrl?: string
}

export interface StepItem {
  stepNumber: number
  instruction: string
  duration?: string
  tip?: string
}

export interface ReviewItem {
  id: string
  author: string
  avatar: string
  rating: number
  date: string
  text: string
  isSpoken: boolean
  language?: 'en' | 'hi' | 'ta'
}

export interface RecipeData {
  id: string
  title: string
  titleOriginal?: string
  description: string
  language: 'ta' | 'en' | 'hi'
  category: string
  cook: {
    name: string
    avatar: string
    location: string
    badge?: string
  }
  prepTime: number
  cookTime: number
  servings: number
  rating: number
  reviewCount: number
  cookedCount: number
  viewCount: number
  shareCount: number
  bayesianRating: number
  trendScore: number
  image: string
  originalAudioDuration?: string
  audioSampleUrl?: string
  originalTranscript?: string
  ingredients: IngredientItem[]
  steps: StepItem[]
  tips: string[]
  alternatives?: string
  importantNote?: string
  reviews: ReviewItem[]
  isDemo: boolean
}

// 6 realistic seed recipes: 2 Tamil, 2 English, 2 Hindi
export const SEED_RECIPES: RecipeData[] = [
  {
    id: 'ta-rasam',
    title: 'Village Style Thakkali Poondu Rasam',
    titleOriginal: 'கிராமத்து தக்காளி பூண்டு ரசம்',
    description: 'A comforting, peppery Tamil rasam crushed in a traditional ammikallu style with country tomatoes, crushed garlic cloves, cumin, and fresh curry leaves.',
    language: 'ta',
    category: 'Traditional',
    cook: {
      name: 'Meenakshi Ammal',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      location: 'Madurai, Tamil Nadu',
      badge: 'Village Elder Cook'
    },
    prepTime: 10,
    cookTime: 15,
    servings: 4,
    rating: 4.9,
    reviewCount: 48,
    cookedCount: 230,
    viewCount: 1420,
    shareCount: 115,
    bayesianRating: 4.86,
    trendScore: 380,
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=80',
    originalAudioDuration: '02:45',
    audioSampleUrl: '',
    ingredients: [
      { id: 'i1', name: 'Country Tomatoes (நாட்டு தக்காளி)', quantity: '3', unit: 'medium', note: 'finely crushed by hand' },
      { id: 'i2', name: 'Garlic cloves with skin (பூண்டு)', quantity: '10', unit: 'cloves', note: 'crushed lightly in pestle' },
      { id: 'i3', name: 'Black peppercorns (மிளகு)', quantity: '1.5', unit: 'tsp', note: 'coarsely ground' },
      { id: 'i4', name: 'Cumin seeds (சீரகம்)', quantity: '1.5', unit: 'tsp', note: 'coarsely ground' },
      { id: 'i5', name: 'Tamarind extract (புளி கரைசல்)', quantity: '1', unit: 'cup', note: 'lemon-sized tamarind soaked in water' },
      { id: 'i6', name: 'Mustard seeds (கடுகு)', quantity: '1', unit: 'tsp' },
      { id: 'i7', name: 'Curry leaves & Coriander (கருவேப்பிலை கொத்தமல்லி)', quantity: '1', unit: 'handful', note: 'freshly torn' },
      { id: 'i8', name: 'Turmeric powder & Asafoetida (பெருங்காயம்)', quantity: '0.5', unit: 'tsp' },
      { id: 'i9', name: 'Cold pressed sesame oil or Ghee', quantity: '1.5', unit: 'tbsp' }
    ],
    steps: [
      {
        stepNumber: 1,
        instruction: 'In a clay pot or heavy vessel, mash the ripe country tomatoes by hand with tamarind water, turmeric powder, and sea salt until juicy.',
        duration: '3 mins',
        tip: 'Mashing tomatoes by hand releases authentic natural pectin and umami flavours.'
      },
      {
        stepNumber: 2,
        instruction: 'Coarsely crush black peppercorns, cumin seeds, garlic with skin, and one sprig of curry leaves using a mortar and pestle.',
        duration: '2 mins',
        tip: 'Do not use a high-speed blender powder; coarse crushed texture gives authentic village aroma.'
      },
      {
        stepNumber: 3,
        instruction: 'Heat sesame oil or ghee in an eeya chombu or pan. Splutter mustard seeds, dried red chilli, and asafoetida (perungayam).',
        duration: '2 mins'
      },
      {
        stepNumber: 4,
        instruction: 'Add the crushed pepper-garlic paste into the oil. Sauté gently on low heat for exactly 30 seconds until aromatic without burning.',
        duration: '1 min'
      },
      {
        stepNumber: 5,
        instruction: 'Pour in the tomato-tamarind water. Bring to a very gentle simmer on low heat.',
        duration: '5 mins'
      },
      {
        stepNumber: 6,
        instruction: 'When frothy white foam rises to the brim (நுரைத்து வரும்போது), switch off immediately! Never boil rasam hard.',
        duration: '2 mins',
        tip: 'Hard boiling makes rasam bitter. Switch off the flame the instant foam gathers at the surface.'
      },
      {
        stepNumber: 7,
        instruction: 'Garnish with freshly chopped coriander leaves, cover with a tight lid for 5 minutes, and serve hot over steaming rice with appalam.',
        duration: '1 min'
      }
    ],
    tips: [
      'Always switch off heat as soon as foam rises. Boiling spoils the delicate volatile aroma of cumin and coriander.',
      'Leave the garlic peel on when crushing – it holds the earthy fragrance.'
    ],
    reviews: [
      {
        id: 'r1',
        author: 'Kavitha R.',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        rating: 5,
        date: '2 days ago',
        text: 'The instruction to stop boiling once foam appears made this identical to my patti\'s rasam. Incredible comfort food!',
        isSpoken: true
      },
      {
        id: 'r2',
        author: 'Senthil Nathan',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
        rating: 5,
        date: '5 days ago',
        text: 'Used eeya chombu with freshly crushed black pepper and garlic. Cured my cold immediately.',
        isSpoken: false
      }
    ],
    isDemo: true
  },
  {
    id: 'ta-sambar',
    title: 'Traditional Arachuvitta Murungakkai Sambar',
    titleOriginal: 'பாரம்பரிய அரைத்துவிட்ட முருங்கைக்காய் சாம்பார்',
    description: 'Heritage Tamil wedding-style sambar prepared with freshly roasted and stone-ground spices, grated coconut, tender drumsticks, and ghee tempering.',
    language: 'ta',
    category: 'Lunch',
    cook: {
      name: 'Lakshmi Ramaswamy',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      location: 'Thanjavur, Tamil Nadu',
      badge: 'Heritage Home Chef'
    },
    prepTime: 20,
    cookTime: 25,
    servings: 5,
    rating: 4.95,
    reviewCount: 36,
    cookedCount: 195,
    viewCount: 1280,
    shareCount: 94,
    bayesianRating: 4.89,
    trendScore: 340,
    image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=800&auto=format&fit=crop&q=80',
    originalAudioDuration: '03:15',
    audioSampleUrl: '',
    ingredients: [
      { id: 'i1', name: 'Toor dal (துவரம் பருப்பு)', quantity: '0.75', unit: 'cup', note: 'boiled soft with pinch of turmeric & ghee' },
      { id: 'i2', name: 'Fresh drumsticks (முருங்கைக்காய்)', quantity: '2', unit: 'pieces', note: 'cut into 2-inch batons' },
      { id: 'i3', name: 'Shallots / Small onions (சின்ன வெங்காயம்)', quantity: '12', unit: 'whole', note: 'peeled whole' },
      { id: 'i4', name: 'Chana dal & Coriander seeds', quantity: '2', unit: 'tbsp each', note: 'for fresh masala paste' },
      { id: 'i5', name: 'Dried Byadgi & Guntur red chillies', quantity: '5', unit: 'pieces' },
      { id: 'i6', name: 'Fresh grated coconut (தேங்காய் துருவல்)', quantity: '0.5', unit: 'cup' },
      { id: 'i7', name: 'Tamarind pulp (புளி)', quantity: '1', unit: 'lemon sized' },
      { id: 'i8', name: 'Pure Cow Ghee', quantity: '2', unit: 'tbsp' }
    ],
    steps: [
      {
        stepNumber: 1,
        instruction: 'Pressure cook toor dal with 2 cups water, pinch of turmeric, and drops of castor oil/ghee for 4 whistles until completely mashable.',
        duration: '10 mins'
      },
      {
        stepNumber: 2,
        instruction: 'Roast chana dal, coriander seeds, fenugreek seeds, and dried red chillies in a teaspoon of oil until golden and fragrant. Add grated coconut at the end for 30 seconds.',
        duration: '4 mins'
      },
      {
        stepNumber: 3,
        instruction: 'Grind roasted ingredients with a splash of water into a smooth, thick arachuvitta spice paste.',
        duration: '3 mins'
      },
      {
        stepNumber: 4,
        instruction: 'In a vessel, boil tamarind water with turmeric, salt, drumsticks, and shallots until the raw tamarind smell vanishes and drumsticks soften.',
        duration: '8 mins'
      },
      {
        stepNumber: 5,
        instruction: 'Add the mashed toor dal and stir well. Now pour in the freshly ground coconut spice paste and let it simmer on medium heat.',
        duration: '5 mins'
      },
      {
        stepNumber: 6,
        instruction: 'Prepare tempering in ghee with mustard seeds, fenugreek seeds, curry leaves, and generous asafoetida. Pour sizzling tadka over sambar.',
        duration: '2 mins'
      }
    ],
    tips: [
      'Roast fenugreek seeds lightly on low flame; browning them too dark makes the entire sambar bitter.',
      'Small onions (shallots) provide the authentic sweetness that large onions cannot replicate.'
    ],
    reviews: [
      {
        id: 'r1',
        author: 'Dhanalakshmi V.',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
        rating: 5,
        date: '1 week ago',
        text: 'The freshly ground coconut masala makes all the difference. Smelled like a Thanjavur wedding!',
        isSpoken: true
      }
    ],
    isDemo: true
  },
  {
    id: 'en-curdrice',
    title: 'Tempered South Indian Curd Rice (Thayir Sadam)',
    titleOriginal: 'South Indian Thayir Sadam',
    description: 'Creamy, cooling homestyle curd rice enriched with warm mashed short-grain rice, whole milk, fresh homemade yogurt, ginger, green chillies, and pomegranate pearls.',
    language: 'en',
    category: 'Lunch',
    cook: {
      name: 'Priya Sharma',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      location: 'Bengaluru, Karnataka',
      badge: 'Comfort Food Specialist'
    },
    prepTime: 5,
    cookTime: 15,
    servings: 3,
    rating: 4.88,
    reviewCount: 52,
    cookedCount: 310,
    viewCount: 1850,
    shareCount: 140,
    bayesianRating: 4.85,
    trendScore: 420,
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800&auto=format&fit=crop&q=80',
    originalAudioDuration: '02:10',
    audioSampleUrl: '',
    ingredients: [
      { id: 'i1', name: 'Raw short-grain rice (Sona Masoori or Ponni)', quantity: '1', unit: 'cup', note: 'overcooked slightly soft' },
      { id: 'i2', name: 'Fresh thick yogurt / curd', quantity: '1.5', unit: 'cups', note: 'not sour' },
      { id: 'i3', name: 'Warm boiled whole milk', quantity: '0.5', unit: 'cup', note: 'prevents curd from turning sour later' },
      { id: 'i4', name: 'Fresh ginger', quantity: '1', unit: 'inch', note: 'finely minced' },
      { id: 'i5', name: 'Green chillies', quantity: '2', unit: 'pieces', note: 'finely slit' },
      { id: 'i6', name: 'Mustard seeds & Urad dal', quantity: '1', unit: 'tsp each' },
      { id: 'i7', name: 'Curry leaves & Hing', quantity: '1', unit: 'sprig + pinch' },
      { id: 'i8', name: 'Fresh pomegranate pearls or grated raw mango', quantity: '2', unit: 'tbsp', note: 'for garnish' }
    ],
    steps: [
      {
        stepNumber: 1,
        instruction: 'Cook rice with 3.5 cups of water until very soft. While still warm, mash thoroughly with a potato masher or ladle back.',
        duration: '15 mins',
        tip: 'Mashing while hot breaks starch grains so the curd absorbs evenly without separating.'
      },
      {
        stepNumber: 2,
        instruction: 'Add warm milk and salt to the mashed rice first and mix smoothly. Allow to cool to room temperature.',
        duration: '5 mins'
      },
      {
        stepNumber: 3,
        instruction: 'Fold in the fresh curd, minced ginger, and finely chopped green chillies until velvety and rich.',
        duration: '2 mins'
      },
      {
        stepNumber: 4,
        instruction: 'Heat oil or ghee in a tadka pan. Splutter mustard seeds, urad dal until golden brown, curry leaves, and a pinch of asafoetida.',
        duration: '2 mins'
      },
      {
        stepNumber: 5,
        instruction: 'Pour the hot tadka over the curd rice. Top with fresh coriander leaves and bright pomegranate seeds before serving chilled with mango pickle.',
        duration: '1 min'
      }
    ],
    tips: [
      'Mixing half milk and half curd prevents the rice from getting sour if carrying in lunchboxes for travel.',
      'Always let the rice cool before stirring in curd, otherwise the yogurt will split into whey.'
    ],
    reviews: [
      {
        id: 'r1',
        author: 'Arun Krishnan',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
        rating: 5,
        date: '3 days ago',
        text: 'The tip about adding warm milk first saved my lunchbox curd rice from souring by 1 PM! Perfect technique.',
        isSpoken: true
      }
    ],
    isDemo: true
  },
  {
    id: 'en-lemonrice',
    title: 'Tangy Temple-Style Chitranna (Lemon Rice)',
    titleOriginal: 'South Indian Lemon Rice / Chitranna',
    description: 'Vibrant turmeric-hued rice infused with freshly squeezed lemon juice, crunchy roasted peanuts, nutty chana dal, fresh green chillies, and aromatic ginger.',
    language: 'en',
    category: 'Breakfast',
    cook: {
      name: 'Ananya Deshmukh',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      location: 'Mysuru, Karnataka',
      badge: 'Regional Food Historian'
    },
    prepTime: 10,
    cookTime: 12,
    servings: 4,
    rating: 4.82,
    reviewCount: 29,
    cookedCount: 160,
    viewCount: 980,
    shareCount: 68,
    bayesianRating: 4.78,
    trendScore: 290,
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&auto=format&fit=crop&q=80',
    originalAudioDuration: '02:20',
    audioSampleUrl: '',
    ingredients: [
      { id: 'i1', name: 'Cooked rice (grains separated)', quantity: '3', unit: 'cups', note: 'cooled completely' },
      { id: 'i2', name: 'Fresh lemon juice', quantity: '3', unit: 'tbsp', note: 'from 2 juicy lemons' },
      { id: 'i3', name: 'Raw peanuts (groundnuts)', quantity: '0.25', unit: 'cup' },
      { id: 'i4', name: 'Chana dal & Urad dal', quantity: '1', unit: 'tbsp each' },
      { id: 'i5', name: 'Mustard seeds', quantity: '1', unit: 'tsp' },
      { id: 'i6', name: 'Turmeric powder', quantity: '0.5', unit: 'tsp' },
      { id: 'i7', name: 'Green chillies & Fresh ginger', quantity: '3 chillies + 1 inch ginger', note: 'finely sliced' },
      { id: 'i8', name: 'Curry leaves & Asafoetida', quantity: '1 sprig + 0.25 tsp' },
      { id: 'i9', name: 'Sesame or peanut oil', quantity: '2', unit: 'tbsp' }
    ],
    steps: [
      {
        stepNumber: 1,
        instruction: 'Spread cooked rice on a wide plate. Drizzle 1 teaspoon of oil and let it cool completely so grains remain separate and fluffy.',
        duration: '5 mins'
      },
      {
        stepNumber: 2,
        instruction: 'Heat peanut oil in a kadai. Roast raw peanuts on medium-low flame until crisp and golden brown.',
        duration: '3 mins'
      },
      {
        stepNumber: 3,
        instruction: 'Add mustard seeds, chana dal, and urad dal. Sauté until the lentils turn nutty reddish-gold.',
        duration: '2 mins'
      },
      {
        stepNumber: 4,
        instruction: 'Toss in green chillies, ginger, curry leaves, turmeric powder, and hing. Turn off heat immediately so turmeric retains bright yellow color.',
        duration: '1 min'
      },
      {
        stepNumber: 5,
        instruction: 'Stir fresh lemon juice and salt into the hot seasoned oil off the flame (never boil lemon juice as it turns bitter).',
        duration: '1 min',
        tip: 'Always add lemon juice after taking the pan off heat to prevent unpleasant bitterness.'
      },
      {
        stepNumber: 6,
        instruction: 'Gently fold the aromatic golden mixture into cooled rice with a silicone spatula until evenly yellow. Serve with potato fry.',
        duration: '2 mins'
      }
    ],
    tips: [
      'Never heat or boil lemon juice on active flame; heat destroys the fresh citrus aroma and creates bitterness.',
      'Using day-old chilled rice gives the firmest texture without turning mushy.'
    ],
    reviews: [
      {
        id: 'r1',
        author: 'Geetha M.',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
        rating: 5,
        date: '4 days ago',
        text: 'The crunch of the roasted peanuts and the exact ratio of lemon made this taste like temple prasadam!',
        isSpoken: false
      }
    ],
    isDemo: true
  },
  {
    id: 'hi-alooparatha',
    title: 'Dhaba Style Crispy Aloo Paratha',
    titleOriginal: 'ढाबा स्टाइल कुरकुरा आलू पराठा',
    description: 'North Indian golden pan-roasted whole wheat flatbread stuffed with spiced crushed potatoes, roasted anardana (pomegranate seed powder), kasuri methi, and fresh mint.',
    language: 'hi',
    category: 'Breakfast',
    cook: {
      name: 'Rajesh Kumar',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
      location: 'Amritsar, Punjab',
      badge: 'Dhaba Master'
    },
    prepTime: 20,
    cookTime: 15,
    servings: 4,
    rating: 4.93,
    reviewCount: 64,
    cookedCount: 420,
    viewCount: 2450,
    shareCount: 210,
    bayesianRating: 4.91,
    trendScore: 560,
    image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=800&auto=format&fit=crop&q=80',
    originalAudioDuration: '03:40',
    audioSampleUrl: '',
    ingredients: [
      { id: 'i1', name: 'Whole wheat flour (गेहूं का आटा)', quantity: '2', unit: 'cups', note: 'kneaded into soft, pliable dough' },
      { id: 'i2', name: 'Potatoes (उबले आलू)', quantity: '4', unit: 'large', note: 'boiled, cooled and grated' },
      { id: 'i3', name: 'Anardana powder / Pomegranate powder', quantity: '1', unit: 'tsp', note: 'for signature tangy kick' },
      { id: 'i4', name: 'Crushed coriander seeds & Ajwain (अजवायन)', quantity: '1', unit: 'tsp each' },
      { id: 'i5', name: 'Finely chopped green chillies & fresh ginger', quantity: '2 chillies + 1 inch ginger' },
      { id: 'i6', name: 'Kasuri methi (कस्तूरी मेथी)', quantity: '1', unit: 'tbsp', note: 'crushed between palms' },
      { id: 'i7', name: 'Chaat masala & Amchur powder', quantity: '0.75', unit: 'tsp each' },
      { id: 'i8', name: 'White Makhan (Desi butter) or Ghee', quantity: '3', unit: 'tbsp', note: 'for roasting to a crisp' }
    ],
    steps: [
      {
        stepNumber: 1,
        instruction: 'Knead wheat flour with a pinch of salt and water into a relaxed, soft dough. Rest covered for 20 minutes.',
        duration: '20 mins',
        tip: 'The dough must be slightly softer than the potato filling; if the dough is stiff, the filling will burst out.'
      },
      {
        stepNumber: 2,
        instruction: 'Boil potatoes, peel after cooling completely, and grate them. Never mash hot potatoes as they turn gluey and wet.',
        duration: '10 mins'
      },
      {
        stepNumber: 3,
        instruction: 'Mix grated potatoes with anardana, ajwain, crushed coriander seeds, ginger, green chillies, kasuri methi, and salt.',
        duration: '3 mins'
      },
      {
        stepNumber: 4,
        instruction: 'Take a lemon-sized dough ball, roll into a 4-inch disc, place a generous potato ball inside, seal edges together like a pouch, and flatten gently.',
        duration: '2 mins'
      },
      {
        stepNumber: 5,
        instruction: 'Dust with dry flour and roll out evenly with light hands from center towards borders without tearing.',
        duration: '2 mins'
      },
      {
        stepNumber: 6,
        instruction: 'Cook on a hot iron tawa. Roast dry on both sides first, then apply desi ghee or butter generously until spots turn deep reddish-brown and crispy.',
        duration: '4 mins'
      },
      {
        stepNumber: 7,
        instruction: 'Serve smoking hot crowned with a big dollop of melting white butter, mango pickle, and spiced sweet curd.',
        duration: '1 min'
      }
    ],
    tips: [
      'Grate cooled potatoes instead of mashing by hand – no lumps means no tearing when rolling thin!',
      'Roast dry on the tawa first before adding ghee; frying too early leaves the inside dough uncooked.'
    ],
    reviews: [
      {
        id: 'r1',
        author: 'Simran Kaur',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        rating: 5,
        date: 'Yesterday',
        text: 'The anardana tip made it taste exactly like Haveli dhaba parathas on the highway. 10/10!',
        isSpoken: true
      }
    ],
    isDemo: true
  },
  {
    id: 'hi-poha',
    title: 'Indori Spiced Kanda Poha (कांदा पोहा)',
    titleOriginal: 'इंदौरी कांदा पोहा',
    description: 'Steamed fluffy flattened rice seasoned with mustard seeds, fennel (saunf), crunchy peanuts, soft potatoes, onions, finished with Indori Jeeravan masala and sev.',
    language: 'hi',
    category: 'Breakfast',
    cook: {
      name: 'Sunita Agrawal',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      location: 'Indore, Madhya Pradesh',
      badge: 'Street Food Maestro'
    },
    prepTime: 10,
    cookTime: 12,
    servings: 3,
    rating: 4.87,
    reviewCount: 41,
    cookedCount: 275,
    viewCount: 1620,
    shareCount: 130,
    bayesianRating: 4.84,
    trendScore: 395,
    image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=800&auto=format&fit=crop&q=80',
    originalAudioDuration: '02:30',
    audioSampleUrl: '',
    ingredients: [
      { id: 'i1', name: 'Thick flattened rice / Poha (मोटा पोहा)', quantity: '2', unit: 'cups', note: 'rinsed gently and drained in colander' },
      { id: 'i2', name: 'Finely sliced onions (कांदा)', quantity: '1', unit: 'large' },
      { id: 'i3', name: 'Raw peanuts (मूंगफली)', quantity: '0.25', unit: 'cup' },
      { id: 'i4', name: 'Fennel seeds / Saunf (सौंफ)', quantity: '1', unit: 'tsp', note: 'crucial for Indori style' },
      { id: 'i5', name: 'Mustard seeds & Cumin', quantity: '0.5', unit: 'tsp each' },
      { id: 'i6', name: 'Finely diced potatoes', quantity: '1', unit: 'small', note: 'shallow fried until tender' },
      { id: 'i7', name: 'Green chillies & Turmeric powder', quantity: '2 chillies + 0.5 tsp turmeric' },
      { id: 'i8', name: 'Sugar and Salt', quantity: '1 tsp sugar + salt to taste' },
      { id: 'i9', name: 'Ratlam / Ujjaini Sev, Fresh Pomegranate & Jeeravan Masala', quantity: 'for topping' }
    ],
    steps: [
      {
        stepNumber: 1,
        instruction: 'Rinse thick poha in a colander under running water for 30 seconds. Gently toss with salt, sugar, and turmeric powder. Let it rest to fluff up.',
        duration: '5 mins',
        tip: 'Never soak poha in a bowl of standing water; rinse in a strainer so it drains immediately and stays separate.'
      },
      {
        stepNumber: 2,
        instruction: 'Heat peanut oil in a kadai. Fry peanuts until crunchy, then scoop out and set aside.',
        duration: '3 mins'
      },
      {
        stepNumber: 3,
        instruction: 'In the same oil, add mustard seeds, cumin seeds, and fennel seeds (saunf). Let them splutter.',
        duration: '1 min'
      },
      {
        stepNumber: 4,
        instruction: 'Add diced potatoes and fry covered for 3 minutes until tender. Then add sliced onions and green chillies, sautéing until translucent (do not brown onions).',
        duration: '4 mins'
      },
      {
        stepNumber: 5,
        instruction: 'Gently add the soaked yellow poha. Sprinkle 2 tablespoons of water, cover with a tight lid, and steam on lowest heat for 3 minutes.',
        duration: '3 mins'
      },
      {
        stepNumber: 6,
        instruction: 'Turn off heat. Squeeze fresh lemon juice, sprinkle crispy sev, roasted peanuts, fresh coriander, pomegranate pearls, and a pinch of Indori Jeeravan masala.',
        duration: '1 min'
      }
    ],
    tips: [
      'Indori secret: Add fennel seeds (saunf) to the tadka and steam the poha covered with a splash of water for the softest grains.',
      'A pinch of sugar balances the lemon juice and savoury spices.'
    ],
    reviews: [
      {
        id: 'r1',
        author: 'Amit Joshi',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
        rating: 5,
        date: '5 days ago',
        text: 'The saunf and jeeravan masala gave it the exact Sarafa Bazar Indore taste. Simply superb!',
        isSpoken: true
      }
    ],
    isDemo: true
  },
  {
    id: 'ta-venpongal',
    title: 'Ghee Pepper Ven Pongal',
    titleOriginal: 'நெய் மிளகு வெண் பொங்கல்',
    description: 'Silky, melt-in-mouth rice and moong dal porridge tempered with whole black pepper, cumin, ginger, cashews, and generous cow ghee.',
    language: 'ta',
    category: 'Breakfast',
    cook: {
      name: 'Kalyani Viswanathan',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      location: 'Kumbakonam, Tamil Nadu',
      badge: 'Temple Kitchen Cook'
    },
    prepTime: 10,
    cookTime: 20,
    servings: 4,
    rating: 4.85,
    reviewCount: 31,
    cookedCount: 178,
    viewCount: 1120,
    shareCount: 75,
    bayesianRating: 4.80,
    trendScore: 315,
    image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=800&auto=format&fit=crop&q=80',
    ingredients: [
      { id: 'i1', name: 'Raw rice (பச்சரிசி)', quantity: '1', unit: 'cup' },
      { id: 'i2', name: 'Split yellow moong dal (பாசிப்பருப்பு)', quantity: '0.5', unit: 'cup' },
      { id: 'i3', name: 'Whole black peppercorns & Cumin', quantity: '1.5', unit: 'tsp each' },
      { id: 'i4', name: 'Pure Cow Ghee', quantity: '4', unit: 'tbsp' }
    ],
    steps: [
      { stepNumber: 1, instruction: 'Dry roast moong dal until fragrant, wash with raw rice, and pressure cook with 4.5 cups water for 5 whistles.' },
      { stepNumber: 2, instruction: 'Mash well while hot. Fry cashews, crushed pepper, cumin, ginger, and curry leaves in ghee and fold in.' }
    ],
    tips: ['Use 4.5x water for soft hotel-style pongal texture.'],
    alternatives: 'You can replace white rice with millets (thinai or varagu) using the same 1:4 water ratio.',
    importantNote: 'Never skip dry roasting the moong dal; it gives pongal its signature nutty aroma.',
    reviews: [],
    isDemo: true
  },
  {
    id: 'en-masaladosa',
    title: 'Crispy Bengaluru Masala Dosa',
    titleOriginal: 'Masala Dosa',
    description: 'Golden fermented rice-lentil crepe spread with spicy red garlic chutney and stuffed with turmeric-tempered potato palya.',
    language: 'en',
    category: 'Breakfast',
    cook: {
      name: 'Raghavendra Rao',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      location: 'Bengaluru, Karnataka',
      badge: 'Tiffin Master'
    },
    prepTime: 15,
    cookTime: 20,
    servings: 4,
    rating: 4.91,
    reviewCount: 44,
    cookedCount: 290,
    viewCount: 1940,
    shareCount: 162,
    bayesianRating: 4.87,
    trendScore: 445,
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=800&auto=format&fit=crop&q=80',
    ingredients: [
      { id: 'i1', name: 'Fermented Dosa Batter', quantity: '3', unit: 'cups' },
      { id: 'i2', name: 'Boiled Potatoes', quantity: '3', unit: 'medium' },
      { id: 'i3', name: 'Onions & Green Chillies', quantity: '2', unit: 'sliced' },
      { id: 'i4', name: 'Ghee or Butter', quantity: '2', unit: 'tbsp' }
    ],
    steps: [
      { stepNumber: 1, instruction: 'Temper mustard, chana dal, onions, turmeric, and mix in mashed boiled potatoes.' },
      { stepNumber: 2, instruction: 'Spread batter thin on hot cast-iron tawa, drizzle ghee, fill with potato palya, and fold crisp.' }
    ],
    tips: ['Sprinkle water on the tawa and wipe before pouring each dosa for even browning.'],
    alternatives: 'Use coconut oil instead of ghee for a dairy-free crispy finish.',
    importantNote: 'Ensure the tawa is medium-hot, not smoking hot, before spreading batter.',
    reviews: [],
    isDemo: true
  },
  {
    id: 'hi-daltadka',
    title: 'Smoky Dhaba Dal Tadka',
    titleOriginal: 'ढाबा दाल तड़का',
    description: 'Creamy yellow toor and masoor lentils infused with a double tempering of browned garlic, cumin, hing, and Kashmiri red chillies.',
    language: 'hi',
    category: 'Dinner',
    cook: {
      name: 'Vikram Singh',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      location: 'Jaipur, Rajasthan',
      badge: 'Highway Cook'
    },
    prepTime: 10,
    cookTime: 25,
    servings: 4,
    rating: 4.79,
    reviewCount: 25,
    cookedCount: 145,
    viewCount: 890,
    shareCount: 54,
    bayesianRating: 4.72,
    trendScore: 260,
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=80',
    ingredients: [
      { id: 'i1', name: 'Toor & Masoor Dal mix', quantity: '1', unit: 'cup' },
      { id: 'i2', name: 'Garlic cloves', quantity: '8', unit: 'finely chopped' },
      { id: 'i3', name: 'Tomatoes & Onions', quantity: '2', unit: 'chopped' },
      { id: 'i4', name: 'Desi Ghee', quantity: '2', unit: 'tbsp' }
    ],
    steps: [
      { stepNumber: 1, instruction: 'Pressure cook soaked dals with turmeric and salt for 3 whistles.' },
      { stepNumber: 2, instruction: 'Sauté onion-tomato masala, pour dal, and finish with sizzling garlic-chilli ghee tadka.' }
    ],
    tips: ['Add a pinch of kasuri methi right at the end.'],
    alternatives: 'Moong dal can be used instead of masoor dal for a lighter dinner.',
    importantNote: 'Do not over-whistle the dal; keep a slight grain texture.',
    reviews: [],
    isDemo: true
  },
  {
    id: 'en-meduvada',
    title: 'Fluffy Crispy Medu Vada',
    titleOriginal: 'உளுந்து வடை',
    description: 'Golden, doughnut-shaped urad dal fritters that are shatteringly crisp outside and cloud-soft inside, studded with black pepper and curry leaves.',
    language: 'en',
    category: 'Snacks',
    cook: {
      name: 'Saraswathi Iyer',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      location: 'Chennai, Tamil Nadu',
      badge: 'Evening Snack Pro'
    },
    prepTime: 20,
    cookTime: 15,
    servings: 4,
    rating: 4.74,
    reviewCount: 21,
    cookedCount: 118,
    viewCount: 740,
    shareCount: 42,
    bayesianRating: 4.68,
    trendScore: 220,
    image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=800&auto=format&fit=crop&q=80',
    ingredients: [
      { id: 'i1', name: 'Whole skinned urad dal', quantity: '1', unit: 'cup', note: 'soaked 2 hours' },
      { id: 'i2', name: 'Rice flour', quantity: '1', unit: 'tbsp', note: 'for crispness' },
      { id: 'i3', name: 'Crushed black pepper & Ginger', quantity: '1', unit: 'tsp each' }
    ],
    steps: [
      { stepNumber: 1, instruction: 'Grind soaked urad dal with ice-cold water added spoon by spoon until fluffy and airy.' },
      { stepNumber: 2, instruction: 'Mix spices, shape on wet palms with center hole, and deep-fry on medium flame until golden.' }
    ],
    tips: ['Drop a tiny bit of batter in water—if it floats, it is aerated enough to fry.'],
    alternatives: 'You can bake or air-fry oiled vadas at 190°C for a low-oil snack.',
    importantNote: 'Adding too much water while grinding prevents vadas from holding shape.',
    reviews: [],
    isDemo: true
  }
]

export const DEMO_RECIPES = SEED_RECIPES

// App metadata
export const APP_NAME = 'Suvai'
export const APP_TAGLINE = 'Don\'t type. Don\'t film. Just speak.'
export const APP_DESCRIPTION = 'Mobile-first, voice-first Indian recipe community. Speak in Tamil, Hindi, or English.'
export const APP_VERSION = '0.1.0'
