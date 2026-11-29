-- Demo-only recipe data. Apply the schema migrations before running this file.
-- Replace the three UUID values below with existing public.profiles.id values.
-- This script does not create Auth users or modify profile names/roles.
-- The supplied profile names are labels only; recipes display the mapped users' existing names.
-- All recipe and ingredient audio/image URLs remain NULL; browser TTS uses recipe text.
-- Re-running this file updates these stable recipe IDs and replaces their ingredients/steps.

begin;

do $seed$
declare
  seed_data jsonb := $seed_json$
{
  "profiles": [
    {
      "key": "english_cook",
      "display_name": "Balakumaran S",
      "preferred_language": "en"
    },
    {
      "key": "tamil_cook",
      "display_name": "Meenakshi Sundaram",
      "preferred_language": "ta"
    },
    {
      "key": "hindi_cook",
      "display_name": "Rohan Kulkarni",
      "preferred_language": "hi"
    }
  ],
  "recipes": [
    {
      "profile_key": "english_cook",
      "title": "Roasted Garlic & Mushroom Toast",
      "title_original": null,
      "description": "Crispy sourdough topped with herb-sautéed cremini mushrooms and creamy roasted garlic spread.",
      "language": "en",
      "category": "Breakfast",
      "prep_time": 10,
      "cook_time": 15,
      "servings": 2,
      "original_transcript": "Start by slicing cremini mushrooms and sautéing them in olive oil with thyme until browned. Spread roasted garlic paste over toasted sourdough, pile the warm mushrooms on top, and finish with cracked black pepper.",
      "tips": [
        "Avoid crowding the pan so the mushrooms brown instead of steaming.",
        "Use thick-cut country bread to hold the moisture."
      ],
      "audio_url": null,
      "image_url": null,
      "ingredients": [
        {
          "name": "Sourdough bread",
          "quantity": "2",
          "unit": "slices",
          "note": "thick cut",
          "audio_url": null
        },
        {
          "name": "Cremini mushrooms",
          "quantity": "200",
          "unit": "g",
          "note": "sliced",
          "audio_url": null
        },
        {
          "name": "Olive oil",
          "quantity": "1.5",
          "unit": "tbsp",
          "note": null,
          "audio_url": null
        },
        {
          "name": "Fresh thyme leaves",
          "quantity": "1",
          "unit": "tsp",
          "note": null,
          "audio_url": null
        },
        {
          "name": "Roasted garlic cloves",
          "quantity": "3",
          "unit": "cloves",
          "note": "mashed",
          "audio_url": null
        },
        {
          "name": "Black pepper",
          "quantity": "0.5",
          "unit": "tsp",
          "note": "freshly ground",
          "audio_url": null
        }
      ],
      "steps": [
        {
          "step_number": 1,
          "instruction": "Heat olive oil in a wide skillet over medium-high heat.",
          "duration": 2,
          "tip": null
        },
        {
          "step_number": 2,
          "instruction": "Add sliced mushrooms and thyme, cooking until golden brown and tender.",
          "duration": 8,
          "tip": "Season with salt only at the end."
        },
        {
          "step_number": 3,
          "instruction": "Toast the sourdough slices until crisp on both sides.",
          "duration": 3,
          "tip": null
        },
        {
          "step_number": 4,
          "instruction": "Spread mashed roasted garlic onto each toast, top with mushrooms, and sprinkle with black pepper.",
          "duration": 2,
          "tip": null
        }
      ],
      "seed_id": "e0c4e014-ba3a-5ec0-9fd6-0d967623af33"
    },
    {
      "profile_key": "english_cook",
      "title": "Lemon Herb Quinoa Salad",
      "title_original": null,
      "description": "Refreshing grain salad tossed with crisp cucumber, cherry tomatoes, parsley, and bright lemon dressing.",
      "language": "en",
      "category": "Salad",
      "prep_time": 15,
      "cook_time": 15,
      "servings": 4,
      "original_transcript": "Rinse the quinoa thoroughly and simmer in water until fluffy. Let it cool completely before tossing with diced cucumber, halved cherry tomatoes, chopped parsley, olive oil, and fresh lemon juice.",
      "tips": [
        "Rinse quinoa well to remove its natural bitter coating.",
        "Chill for 20 minutes before serving for deeper flavor."
      ],
      "audio_url": null,
      "image_url": null,
      "ingredients": [
        {
          "name": "White quinoa",
          "quantity": "1",
          "unit": "cup",
          "note": "rinsed",
          "audio_url": null
        },
        {
          "name": "Water",
          "quantity": "2",
          "unit": "cups",
          "note": null,
          "audio_url": null
        },
        {
          "name": "English cucumber",
          "quantity": "1",
          "unit": "medium",
          "note": "diced",
          "audio_url": null
        },
        {
          "name": "Cherry tomatoes",
          "quantity": "1",
          "unit": "cup",
          "note": "halved",
          "audio_url": null
        },
        {
          "name": "Fresh flat-leaf parsley",
          "quantity": "0.5",
          "unit": "cup",
          "note": "finely chopped",
          "audio_url": null
        },
        {
          "name": "Lemon juice",
          "quantity": "3",
          "unit": "tbsp",
          "note": "freshly squeezed",
          "audio_url": null
        },
        {
          "name": "Extra virgin olive oil",
          "quantity": "2",
          "unit": "tbsp",
          "note": null,
          "audio_url": null
        }
      ],
      "steps": [
        {
          "step_number": 1,
          "instruction": "Combine rinsed quinoa and water in a saucepan, bring to a boil, then cover and simmer on low.",
          "duration": 15,
          "tip": null
        },
        {
          "step_number": 2,
          "instruction": "Remove from heat, fluff with a fork, and let the quinoa cool to room temperature.",
          "duration": 10,
          "tip": null
        },
        {
          "step_number": 3,
          "instruction": "In a large bowl, mix the cooled quinoa with cucumber, tomatoes, and parsley.",
          "duration": 3,
          "tip": null
        },
        {
          "step_number": 4,
          "instruction": "Whisk lemon juice, olive oil, and salt together, pour over the salad, and toss well.",
          "duration": 2,
          "tip": null
        }
      ],
      "seed_id": "143597db-b439-59d4-9b2f-2dc407981dc1"
    },
    {
      "profile_key": "english_cook",
      "title": "Honey Glazed Pan-Seared Salmon",
      "title_original": null,
      "description": "Flaky salmon fillets seared until crisp and coated in a savory-sweet honey soy glaze.",
      "language": "en",
      "category": "Main Course",
      "prep_time": 10,
      "cook_time": 12,
      "servings": 2,
      "original_transcript": "Pat the salmon fillets dry and sear them skin-side down in a hot pan. Flip carefully, pour in a quick mixture of honey, soy sauce, and minced ginger, and spoon the bubbling glaze over the fish until cooked through.",
      "tips": [
        "Dry the salmon skin with paper towels for maximum crispiness.",
        "Do not overcook; remove from heat once the center flakes easily."
      ],
      "audio_url": null,
      "image_url": null,
      "ingredients": [
        {
          "name": "Salmon fillets",
          "quantity": "2",
          "unit": "fillets",
          "note": "skin-on, about 150g each",
          "audio_url": null
        },
        {
          "name": "Honey",
          "quantity": "2",
          "unit": "tbsp",
          "note": null,
          "audio_url": null
        },
        {
          "name": "Low-sodium soy sauce",
          "quantity": "1.5",
          "unit": "tbsp",
          "note": null,
          "audio_url": null
        },
        {
          "name": "Fresh ginger",
          "quantity": "1",
          "unit": "tsp",
          "note": "grated",
          "audio_url": null
        },
        {
          "name": "Neutral cooking oil",
          "quantity": "1",
          "unit": "tbsp",
          "note": null,
          "audio_url": null
        }
      ],
      "steps": [
        {
          "step_number": 1,
          "instruction": "Whisk honey, soy sauce, and grated ginger together in a small bowl.",
          "duration": 2,
          "tip": null
        },
        {
          "step_number": 2,
          "instruction": "Heat oil in a nonstick skillet over medium-high heat and place salmon skin-side down.",
          "duration": 5,
          "tip": "Press gently with a spatula for the first 10 seconds."
        },
        {
          "step_number": 3,
          "instruction": "Flip the fillets and pour the honey-soy mixture into the pan.",
          "duration": 3,
          "tip": null
        },
        {
          "step_number": 4,
          "instruction": "Baste the salmon with the thickened glaze until opaque and flaky, then serve immediately.",
          "duration": 2,
          "tip": null
        }
      ],
      "seed_id": "5e461338-abd8-56c7-9cfc-d686c05d9724"
    },
    {
      "profile_key": "tamil_cook",
      "title": "மிளகு ரசம்",
      "title_original": "மிளகு ரசம்",
      "description": "மிளகு, சீரகம் மற்றும் பூண்டு சேர்த்து தயாரிக்கப்படும் பாரம்பரிய தென்னிந்திய ரசம்.",
      "language": "ta",
      "category": "குழம்பு வகை",
      "prep_time": 10,
      "cook_time": 15,
      "servings": 4,
      "original_transcript": "முதலில் புளியை வெந்நீரில் ஊறவைத்து கரைத்துக்கொள்ளவும். மிளகு, சீரகம், பூண்டு ஆகியவற்றை கொரகொரப்பாக இடித்து, தக்காளியுடன் சேர்த்து கொதிக்க வைத்து, இறுதியில் நெய்யில் கடுகு தாளித்து இறக்கவும்.",
      "tips": [
        "ரசம் அதிகம் கொதிக்க விடாமல் நுரை கட்டி வரும்போது இறக்கவும்.",
        "புதிதாக இடித்த மிளகு-சீரகப் பொடி நல்ல மணத்தைத் தரும்."
      ],
      "audio_url": null,
      "image_url": null,
      "ingredients": [
        {
          "name": "புளி",
          "quantity": "1",
          "unit": "நெல்லிக்காய் அளவு",
          "note": "கரைத்தது",
          "audio_url": null
        },
        {
          "name": "பழுத்த தக்காளி",
          "quantity": "2",
          "unit": "எண்ணிக்கை",
          "note": "நறுக்கியது",
          "audio_url": null
        },
        {
          "name": "கருப்பு மிளகு",
          "quantity": "1.5",
          "unit": "தேக்கரண்டி",
          "note": null,
          "audio_url": null
        },
        {
          "name": "சீரகம்",
          "quantity": "1",
          "unit": "தேக்கரண்டி",
          "note": null,
          "audio_url": null
        },
        {
          "name": "பூண்டு",
          "quantity": "5",
          "unit": "பல்",
          "note": "தட்டியது",
          "audio_url": null
        },
        {
          "name": "மஞ்சள் தூள்",
          "quantity": "0.25",
          "unit": "தேக்கரண்டி",
          "note": null,
          "audio_url": null
        },
        {
          "name": "கொத்தமல்லி தழை",
          "quantity": "2",
          "unit": "மேசைக்கரண்டி",
          "note": "பொடியாக நறுக்கியது",
          "audio_url": null
        }
      ],
      "steps": [
        {
          "step_number": 1,
          "instruction": "மிளகு, சீரகம் மற்றும் பூண்டை உரலில் கொரகொரப்பாக இடித்து தனியே வைக்கவும்.",
          "duration": 3,
          "tip": null
        },
        {
          "step_number": 2,
          "instruction": "பாத்திரத்தில் புளிக்கரைசல், நறுக்கிய தக்காளி, மஞ்சள் தூள் மற்றும் உப்பு சேர்த்து பச்சை வாசனை போக கொதிக்க விடவும்.",
          "duration": 7,
          "tip": null
        },
        {
          "step_number": 3,
          "instruction": "இடித்த மிளகு கலவையையும் தேவையான தண்ணீரையும் சேர்த்து மிதமான தீயில் வைக்கவும்.",
          "duration": 3,
          "tip": "நுரை பொங்கி வரும்போது அடுப்பை அணைக்கவும்."
        },
        {
          "step_number": 4,
          "instruction": "சிறிது நெய்யில் கடுகு, கறிவேப்பிலை தாளித்து கொட்டி, கொத்தமல்லி தூவி பரிமாறவும்.",
          "duration": 2,
          "tip": null
        }
      ],
      "seed_id": "3d4848db-5292-53b2-85a2-5c7cf2872e8b"
    },
    {
      "profile_key": "tamil_cook",
      "title": "பூண்டு வெங்காய சட்னி",
      "title_original": "பூண்டு வெங்காய சட்னி",
      "description": "இட்லி மற்றும் தோசைக்கு ஏற்ற காரசாரமான வதக்கிய சின்ன வெங்காயப் பூண்டு சட்னி.",
      "language": "ta",
      "category": "சட்னி",
      "prep_time": 10,
      "cook_time": 10,
      "servings": 3,
      "original_transcript": "நல்லெண்ணெயில் சின்ன வெங்காயம், பூண்டு மற்றும் காய்ந்த மிளகாயை பொன்னிறமாக வதக்கவும். ஆறியதும் புளி மற்றும் உப்பு சேர்த்து நைசாக அரைத்து கடுகு தாளித்தால் சுவையான சட்னி தயார்.",
      "tips": [
        "நல்லெண்ணெய் பயன்படுத்தினால் சட்னி கூடுதல் சுவையாக இருக்கும்.",
        "காரத்திற்கு ஏற்ப காய்ந்த மிளகாயை கூட்டியோ குறைத்தோ சேர்க்கலாம்."
      ],
      "audio_url": null,
      "image_url": null,
      "ingredients": [
        {
          "name": "சின்ன வெங்காயம்",
          "quantity": "15",
          "unit": "எண்ணிக்கை",
          "note": "உரித்தது",
          "audio_url": null
        },
        {
          "name": "பூண்டு",
          "quantity": "8",
          "unit": "பல்",
          "note": null,
          "audio_url": null
        },
        {
          "name": "காய்ந்த மிளகாய்",
          "quantity": "5",
          "unit": "எண்ணிக்கை",
          "note": null,
          "audio_url": null
        },
        {
          "name": "புளி",
          "quantity": "1",
          "unit": "சிறிய துண்டு",
          "note": null,
          "audio_url": null
        },
        {
          "name": "நல்லெண்ணெய்",
          "quantity": "2",
          "unit": "மேசைக்கரண்டி",
          "note": null,
          "audio_url": null
        },
        {
          "name": "கடுகு மற்றும் உளுத்தம் பருப்பு",
          "quantity": "1",
          "unit": "தேக்கரண்டி",
          "note": "தாளிக்க",
          "audio_url": null
        }
      ],
      "steps": [
        {
          "step_number": 1,
          "instruction": "வாணலியில் ஒரு மேசைக்கரண்டி நல்லெண்ணெய் ஊற்றி காய்ந்த மிளகாயை லேசாக வறுத்து எடுக்கவும்.",
          "duration": 2,
          "tip": null
        },
        {
          "step_number": 2,
          "instruction": "அதே எண்ணெயில் சின்ன வெங்காயம் மற்றும் பூண்டு சேர்த்து கண்ணாடி பதம் வரும் வரை வதக்கவும்.",
          "duration": 5,
          "tip": null
        },
        {
          "step_number": 3,
          "instruction": "வதக்கிய பொருட்கள் ஆறியதும் புளி, உப்பு மற்றும் சிறிது தண்ணீர் சேர்த்து மிக்ஸியில் அரைக்கவும்.",
          "duration": 2,
          "tip": null
        },
        {
          "step_number": 4,
          "instruction": "மீதமுள்ள எண்ணெயில் கடுகு, உளுத்தம் பருப்பு தாளித்து சட்னியில் சேர்த்து கலக்கவும்.",
          "duration": 1,
          "tip": null
        }
      ],
      "seed_id": "6e724d4c-0393-53bd-b04a-31b770a324f9"
    },
    {
      "profile_key": "tamil_cook",
      "title": "கோதுமை ரவை உப்புமா",
      "title_original": "கோதுமை ரவை உப்புமா",
      "description": "காய்கறிகள் சேர்த்து சத்தாகவும் உதிரியாகவும் செய்யப்படும் காலை உணவு.",
      "language": "ta",
      "category": "காலை உணவு",
      "prep_time": 10,
      "cook_time": 15,
      "servings": 3,
      "original_transcript": "கோதுமை ரவையை லேசாக வறுத்து தனியே வைக்கவும். தாளிப்புடன் நறுக்கிய காய்கறிகளை வதக்கி, அளவான கொதிநீர் ஊற்றி ரவையை சேர்த்து மூடி வேகவைத்தால் உதிரியான உப்புமா கிடைக்கும்.",
      "tips": [
        "ஒரு கப் கோதுமை ரவைக்கு இரண்டு கப் தண்ணீர் சரியான அளவாகும்.",
        "ரவையை வறுத்து செய்தால் ஒட்டாமல் உதிரியாக வரும்."
      ],
      "audio_url": null,
      "image_url": null,
      "ingredients": [
        {
          "name": "கோதுமை ரவை",
          "quantity": "1",
          "unit": "கப்",
          "note": null,
          "audio_url": null
        },
        {
          "name": "தண்ணீர்",
          "quantity": "2",
          "unit": "கப்",
          "note": null,
          "audio_url": null
        },
        {
          "name": "பெரிய வெங்காயம்",
          "quantity": "1",
          "unit": "எண்ணிக்கை",
          "note": "பொடியாக நறுக்கியது",
          "audio_url": null
        },
        {
          "name": "கேரட்",
          "quantity": "0.5",
          "unit": "கப்",
          "note": "பொடியாக நறுக்கியது",
          "audio_url": null
        },
        {
          "name": "பச்சை மிளகாய்",
          "quantity": "2",
          "unit": "எண்ணிக்கை",
          "note": "கீறியது",
          "audio_url": null
        },
        {
          "name": "எண்ணெய்",
          "quantity": "2",
          "unit": "மேசைக்கரண்டி",
          "note": null,
          "audio_url": null
        },
        {
          "name": "கடுகு மற்றும் கடலைப் பருப்பு",
          "quantity": "1",
          "unit": "தேக்கரண்டி",
          "note": null,
          "audio_url": null
        }
      ],
      "steps": [
        {
          "step_number": 1,
          "instruction": "வெறும் வாணலியில் கோதுமை ரவையை மிதமான தீயில் 3 நிமிடங்கள் வறுத்து தனியே வைக்கவும்.",
          "duration": 3,
          "tip": null
        },
        {
          "step_number": 2,
          "instruction": "வாணலியில் எண்ணெய் ஊற்றி கடுகு, கடலைப் பருப்பு தாளித்து, வெங்காயம் மற்றும் பச்சை மிளகாய் சேர்த்து வதக்கவும்.",
          "duration": 4,
          "tip": null
        },
        {
          "step_number": 3,
          "instruction": "நறுக்கிய கேரட், உப்பு மற்றும் இரண்டு கப் தண்ணீர் சேர்த்து நன்கு கொதிக்க விடவும்.",
          "duration": 4,
          "tip": null
        },
        {
          "step_number": 4,
          "instruction": "வறுத்த ரவையை மெதுவாகத் தூவி கிளறி, தீயைக் குறைத்து மூடி போட்டு வேகவிடவும்.",
          "duration": 4,
          "tip": "இறக்கியதும் 5 நிமிடம் மூடியே வைத்திருந்து பரிமாறவும்."
        }
      ],
      "seed_id": "4eaa6605-a6ab-5b03-844a-c03efa798433"
    },
    {
      "profile_key": "hindi_cook",
      "title": "अदरक वाली मसाला चाय",
      "title_original": "अदरक वाली मसाला चाय",
      "description": "कुटी हुई अदरक और हरी इलायची की खुशबू से भरपूर कड़क भारतीय चाय।",
      "language": "hi",
      "category": "पेय",
      "prep_time": 5,
      "cook_time": 10,
      "servings": 2,
      "original_transcript": "एक पैन में पानी उबालें और उसमें कुटी हुई अदरक तथा इलायची डालें। फिर चाय की पत्ती और चीनी डालकर उबलने दें, अंत में दूध मिलाकर दो-तीन उबाल आने तक पकाएं और छान लें।",
      "tips": [
        "अदरक को कद्दूकस करने के बजाय कूटकर डालने से स्वाद बेहतर आता है।",
        "दूध डालने के बाद चाय को धीमी आंच पर दो मिनट पकाएं।"
      ],
      "audio_url": null,
      "image_url": null,
      "ingredients": [
        {
          "name": "पानी",
          "quantity": "1",
          "unit": "कप",
          "note": null,
          "audio_url": null
        },
        {
          "name": "फुल क्रीम दूध",
          "quantity": "1",
          "unit": "कप",
          "note": null,
          "audio_url": null
        },
        {
          "name": "ताज़ा अदरक",
          "quantity": "1",
          "unit": "इंच टुकड़ा",
          "note": "कुटा हुआ",
          "audio_url": null
        },
        {
          "name": "हरी इलायची",
          "quantity": "2",
          "unit": "दाने",
          "note": "कुटी हुई",
          "audio_url": null
        },
        {
          "name": "चाय की पत्ती",
          "quantity": "2",
          "unit": "छोटे चम्मच",
          "note": null,
          "audio_url": null
        },
        {
          "name": "चीनी",
          "quantity": "2",
          "unit": "छोटे चम्मच",
          "note": "स्वादानुसार",
          "audio_url": null
        }
      ],
      "steps": [
        {
          "step_number": 1,
          "instruction": "सॉसपैन में पानी डालकर गर्म करें और उसमें कुटी हुई अदरक तथा इलायची डालें।",
          "duration": 3,
          "tip": null
        },
        {
          "step_number": 2,
          "instruction": "पानी में उबाल आने पर चाय की पत्ती और चीनी डालकर मध्यम आंच पर पकाएं।",
          "duration": 3,
          "tip": null
        },
        {
          "step_number": 3,
          "instruction": "अब दूध डालें और चाय में अच्छा रंग और उबाल आने तक पकने दें।",
          "duration": 3,
          "tip": "चम्मच से चलाते रहें ताकि दूध उफन कर बाहर न गिरे।"
        },
        {
          "step_number": 4,
          "instruction": "गैस बंद करें और छलनी से कप में छानकर गरमागरम परोसें।",
          "duration": 1,
          "tip": null
        }
      ],
      "seed_id": "78fa66fa-d17e-5bea-9f02-17923f83a352"
    },
    {
      "profile_key": "hindi_cook",
      "title": "जीरा आलू",
      "title_original": "जीरा आलू",
      "description": "भुने जीरे और हल्के मसालों में लिपटी उबले आलू की झटपट बनने वाली सूखी सब्ज़ी।",
      "language": "hi",
      "category": "मुख्य भोजन",
      "prep_time": 10,
      "cook_time": 12,
      "servings": 3,
      "original_transcript": "कड़ाही में तेल गरम करके जीरा और हींग तड़काएं। उबले हुए चौकोर कटे आलू डालकर हल्दी, धनिया पाउडर, अमचूर और नमक के साथ सुनहरा होने तक भूनें और हरा धनिया डालकर परोसें।",
      "tips": [
        "आलू को पूरी तरह ठंडा करने के बाद काटें ताकि भूनते समय वे टूटें नहीं।",
        "अमचूर पाउडर सबसे अंत में डालें।"
      ],
      "audio_url": null,
      "image_url": null,
      "ingredients": [
        {
          "name": "उबले आलू",
          "quantity": "4",
          "unit": "मध्यम",
          "note": "चौकोर टुकड़ों में कटे",
          "audio_url": null
        },
        {
          "name": "साबुत जीरा",
          "quantity": "1.5",
          "unit": "छोटे चम्मच",
          "note": null,
          "audio_url": null
        },
        {
          "name": "हल्दी पाउडर",
          "quantity": "0.25",
          "unit": "छोटा चम्मच",
          "note": null,
          "audio_url": null
        },
        {
          "name": "धनिया पाउडर",
          "quantity": "1",
          "unit": "छोटा चम्मच",
          "note": null,
          "audio_url": null
        },
        {
          "name": "अमचूर पाउडर",
          "quantity": "0.5",
          "unit": "छोटा चम्मच",
          "note": null,
          "audio_url": null
        },
        {
          "name": "खाना पकाने का तेल",
          "quantity": "2",
          "unit": "बड़े चम्मच",
          "note": null,
          "audio_url": null
        },
        {
          "name": "हरा धनिया",
          "quantity": "2",
          "unit": "बड़े चम्मच",
          "note": "बारीक कटा हुआ",
          "audio_url": null
        }
      ],
      "steps": [
        {
          "step_number": 1,
          "instruction": "कड़ाही में तेल गरम करें और जीरा डालकर चटकने दें।",
          "duration": 2,
          "tip": "जीरा जलने न पाए, आंच मध्यम रखें।"
        },
        {
          "step_number": 2,
          "instruction": "कटे हुए उबले आलू डालें और हल्की सुनहरी परत आने तक चलाते हुए भूनें।",
          "duration": 5,
          "tip": null
        },
        {
          "step_number": 3,
          "instruction": "हल्दी, धनिया पाउडर और नमक डालकर अच्छी तरह मिलाएं और 3 मिनट तक पकाएं।",
          "duration": 3,
          "tip": null
        },
        {
          "step_number": 4,
          "instruction": "अमचूर पाउडर और कटा हरा धनिया डालकर मिलाएं और गैस बंद कर दें।",
          "duration": 2,
          "tip": null
        }
      ],
      "seed_id": "ce4b17d3-6721-5fa3-922e-45e52678c217"
    },
    {
      "profile_key": "hindi_cook",
      "title": "बेसन का चीला",
      "title_original": "बेसन का चीला",
      "description": "बारीक कटी सब्ज़ियों और अजवाइन से बना स्वादिष्ट और पौष्टिक नाश्ता।",
      "language": "hi",
      "category": "नाश्ता",
      "prep_time": 10,
      "cook_time": 15,
      "servings": 2,
      "original_transcript": "बेसन में पानी मिलाकर चिकना घोल तैयार करें। इसमें बारीक कटा प्याज, टमाटर, हरी मिर्च, अजवाइन और नमक मिलाएं। गरम तवे पर घोल फैलाकर दोनों तरफ से सुनहरा सेक लें।",
      "tips": [
        "घोल न ज़्यादा गाढ़ा हो और न ज़्यादा पतला, डोसे के घोल जैसा रखें।",
        "घोल बनाने के बाद 5 मिनट के लिए ढककर रख दें।"
      ],
      "audio_url": null,
      "image_url": null,
      "ingredients": [
        {
          "name": "बेसन",
          "quantity": "1",
          "unit": "कप",
          "note": "छना हुआ",
          "audio_url": null
        },
        {
          "name": "प्याज",
          "quantity": "1",
          "unit": "छोटा",
          "note": "बारीक कटा हुआ",
          "audio_url": null
        },
        {
          "name": "टमाटर",
          "quantity": "1",
          "unit": "छोटा",
          "note": "बारीक कटा हुआ",
          "audio_url": null
        },
        {
          "name": "हरी मिर्च",
          "quantity": "1",
          "unit": "अदद",
          "note": "बारीक कटी हुई",
          "audio_url": null
        },
        {
          "name": "अजवाइन",
          "quantity": "0.5",
          "unit": "छोटा चम्मच",
          "note": null,
          "audio_url": null
        },
        {
          "name": "पानी",
          "quantity": "0.75",
          "unit": "कप",
          "note": "आवश्यकतानुसार",
          "audio_url": null
        },
        {
          "name": "तेल या घी",
          "quantity": "2",
          "unit": "छोटे चम्मच",
          "note": "सेकने के लिए",
          "audio_url": null
        }
      ],
      "steps": [
        {
          "step_number": 1,
          "instruction": "एक कटोरे में बेसन, अजवाइन और नमक डालें, फिर थोड़ा-थोड़ा पानी मिलाकर गांठ रहित घोल बनाएं।",
          "duration": 3,
          "tip": null
        },
        {
          "step_number": 2,
          "instruction": "घोल में बारीक कटा प्याज, टमाटर और हरी मिर्च डालकर अच्छी तरह फेंट लें।",
          "duration": 2,
          "tip": null
        },
        {
          "step_number": 3,
          "instruction": "नॉन-स्टिक तवा गरम करें, हल्का तेल लगाएं और एक करछी घोल डालकर गोल फैलाएं।",
          "duration": 5,
          "tip": "धीमी से मध्यम आंच पर सेकें।"
        },
        {
          "step_number": 4,
          "instruction": "किनारों पर थोड़ा तेल डालें, पलटकर दूसरी तरफ से भी सुनहरा सेक लें और चटनी के साथ परोसें।",
          "duration": 5,
          "tip": null
        }
      ],
      "seed_id": "636067b6-37bc-5442-a64e-4ef64e732f16"
    }
  ]
}
$seed_json$::jsonb;
  profile_ids jsonb := jsonb_build_object(
    'english_cook', '00000000-0000-4000-8000-000000000001',
    'tamil_cook',   '00000000-0000-4000-8000-000000000002',
    'hindi_cook',   '00000000-0000-4000-8000-000000000003'
  );
  profile_mapping record;
  recipe_data jsonb;
  ingredient_data record;
  step_data record;
  v_profile_id uuid;
  v_recipe_id uuid;
begin
  if (profile_ids ->> 'english_cook')::uuid = (profile_ids ->> 'tamil_cook')::uuid
     or (profile_ids ->> 'english_cook')::uuid = (profile_ids ->> 'hindi_cook')::uuid
     or (profile_ids ->> 'tamil_cook')::uuid = (profile_ids ->> 'hindi_cook')::uuid then
    raise exception 'Each language must map to a different Supabase profile UUID.';
  end if;

  for profile_mapping in
    select key, value::uuid as id
    from jsonb_each_text(profile_ids)
  loop
    if not exists (select 1 from public.profiles where id = profile_mapping.id) then
      raise exception 'Profile UUID for % was not replaced or does not exist in public.profiles.', profile_mapping.key;
    end if;
  end loop;

  for recipe_data in
    select value from jsonb_array_elements(seed_data -> 'recipes')
  loop
    v_recipe_id := (recipe_data ->> 'seed_id')::uuid;
    v_profile_id := (profile_ids ->> (recipe_data ->> 'profile_key'))::uuid;

    if v_profile_id is null then
      raise exception 'Unknown profile_key on recipe: %', recipe_data ->> 'title';
    end if;

    insert into public.recipes (
      id, user_id, title, title_original, description, language, original_transcript,
      audio_url, image_url, category, prep_time, cook_time, servings, tips, status
    ) values (
      v_recipe_id,
      v_profile_id,
      recipe_data ->> 'title',
      nullif(recipe_data ->> 'title_original', ''),
      coalesce(recipe_data ->> 'description', ''),
      recipe_data ->> 'language',
      recipe_data ->> 'original_transcript',
      null,
      null,
      recipe_data ->> 'category',
      (recipe_data ->> 'prep_time')::integer,
      (recipe_data ->> 'cook_time')::integer,
      (recipe_data ->> 'servings')::integer,
      array(select jsonb_array_elements_text(coalesce(recipe_data -> 'tips', '[]'::jsonb))),
      'published'
    )
    on conflict (id) do update set
      user_id = excluded.user_id,
      title = excluded.title,
      title_original = excluded.title_original,
      description = excluded.description,
      language = excluded.language,
      original_transcript = excluded.original_transcript,
      audio_url = null,
      image_url = null,
      category = excluded.category,
      prep_time = excluded.prep_time,
      cook_time = excluded.cook_time,
      servings = excluded.servings,
      tips = excluded.tips,
      status = 'published';

    delete from public.ingredients as i where i.recipe_id = v_recipe_id;
    delete from public.recipe_steps as s where s.recipe_id = v_recipe_id;

    for ingredient_data in
      select value, ordinality as item_order
      from jsonb_array_elements(coalesce(recipe_data -> 'ingredients', '[]'::jsonb)) with ordinality
    loop
      insert into public.ingredients (
        recipe_id, name, quantity, unit, note, audio_url, display_order
      ) values (
        v_recipe_id,
        ingredient_data.value ->> 'name',
        nullif(ingredient_data.value ->> 'quantity', ''),
        nullif(ingredient_data.value ->> 'unit', ''),
        nullif(ingredient_data.value ->> 'note', ''),
        null,
        (ingredient_data.item_order - 1)::integer
      );
    end loop;

    for step_data in
      select value, ordinality as item_order
      from jsonb_array_elements(coalesce(recipe_data -> 'steps', '[]'::jsonb)) with ordinality
    loop
      insert into public.recipe_steps (
        recipe_id, step_number, instruction, duration, tip
      ) values (
        v_recipe_id,
        coalesce((step_data.value ->> 'step_number')::integer, step_data.item_order::integer),
        step_data.value ->> 'instruction',
        nullif(step_data.value ->> 'duration', ''),
        nullif(step_data.value ->> 'tip', '')
      );
    end loop;
  end loop;
end
$seed$;

commit;
