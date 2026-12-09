import type { MenuExtractionResult } from '../types/allergy';

export const SAMPLE_URDU_MENU_IMAGE =
  '/src/assets/images/sample_urdu_menu_1796810659659.jpg';

export const SAMPLE_URDU_WAITER_CARD =
  'مجھے مونگ پھلی (اور مونگ پھلی کے تیل) سے شدید الرجی ہے۔ براہِ کرم تمام اجزاء بشمول مصالحہ جات، چٹنی، کھانے کا تیل اور اوپر کی سجاوٹ اچھی طرح چیک کریں، اور یہ بھی بتائیں کہ آیا مشترکہ کڑاہی، تیل یا برتنوں سے کراس کنٹیمینیشن کا خطرہ تو نہیں ہے۔ اگر آپ کو یقین نہ ہو تو براہِ کرم صاف بتا دیں۔ بہت شکریہ۔';

export const DEMO_PROFILE_DETAILS = {
  dinerName: 'Jawad Ahmed',
  allergyText: 'peanuts, including peanut oil',
  severity: 'anaphylactic' as const,
  carriesEpiPen: true,
  strictCrossContact: true,
};

export const SAMPLE_URDU_MENU: MenuExtractionResult = {
  detected_language: 'Urdu',
  photo_quality: 'clear',
  isSample: true,
  restaurantNote: 'Basera Cafe, Lahore (Illustrative Urdu Demo)',
  dishes: [
    {
      id: 'urdu-basmati-rice',
      original_name: 'سادہ باسمتی چاول',
      english_name: 'Steamed basmati rice',
      price: '220 PKR',
      listed_ingredients: ['steamed basmati rice', 'water', 'salt'],
      unlisted_components: [],
      kitchen_question_native:
        'کیا یہ چاول صرف سادہ پانی اور نمک میں پکائے گئے ہیں، اور کیا برتنوں سے مونگ پھلی لگنے کا کوئی خطرہ تو نہیں؟',
      kitchen_question_english:
        'Is this rice cooked with plain water and salt only, and is there any cross-contact risk from shared utensils?',
      confidence: 0.97,
      readable: true,
    },
    {
      id: 'urdu-fruit-plate',
      original_name: 'تازہ پھلوں کی پلیٹ',
      english_name: 'Fresh seasonal fruit plate',
      price: '320 PKR',
      listed_ingredients: ['mango', 'watermelon', 'guava'],
      unlisted_components: [],
      kitchen_question_native:
        'کیا یہ پھل علیحدہ چھری اور تختے پر کاٹے گئے ہیں جہاں مونگ پھلی یا میوہ جات استعمال نہ ہوئے ہوں؟',
      kitchen_question_english:
        'Is this fruit cut on a separate knife and board away from peanuts or nut garnishes?',
      confidence: 0.96,
      readable: true,
    },
    {
      id: 'urdu-chicken-karahi',
      original_name: 'چکن کڑاہی',
      english_name: 'Chicken karahi',
      price: '1,200 PKR',
      listed_ingredients: ['chicken', 'tomatoes', 'ginger', 'green chilies'],
      unlisted_components: ['cooking oil or ghee', 'karahi spice blend'],
      kitchen_question_native:
        'چکن کڑاہی میں کون سا تیل استعمال ہوا ہے؟ کیا مصالحے یا تیل میں مونگ پھلی تو شامل نہیں اور کیا کڑاہی دھو کر پکایا گیا ہے؟',
      kitchen_question_english:
        'What cooking oil is used in this chicken karahi, does the spice blend contain peanuts, and was the wok washed first?',
      confidence: 0.92,
      readable: true,
    },
    {
      id: 'urdu-dal-makhani',
      original_name: 'دال مکھنی',
      english_name: 'Dal makhani',
      price: '650 PKR',
      listed_ingredients: ['black lentils', 'butter', 'cream', 'garlic'],
      unlisted_components: ['tempering oil (tadka)', 'garam masala'],
      kitchen_question_native:
        'دال مکھنی کے تڑکے میں کون سا تیل یا گھی استعمال ہوا ہے، اور کیا اس میں کسی قسم کی مونگ پھلی کا تیل شامل ہے؟',
      kitchen_question_english:
        'What oil or ghee is used in the tempering for this dal makhani, and could it contain peanut oil?',
      confidence: 0.9,
      readable: true,
    },
    {
      id: 'urdu-chicken-biryani',
      original_name: 'چکن بریانی',
      english_name: 'Chicken biryani',
      price: '950 PKR',
      listed_ingredients: ['basmati rice', 'chicken', 'saffron', 'mint'],
      unlisted_components: ['biryani masala paste', 'cooking oil'],
      kitchen_question_native:
        'کیا بریانی کے مصالحے یا تیل میں مونگ پھلی یا کسی خشک میوے کا پیسٹ شامل کیا گیا ہے؟',
      kitchen_question_english:
        'Does the biryani masala paste or cooking oil include peanuts or ground nut thickeners?',
      confidence: 0.91,
      readable: true,
    },
    {
      id: 'urdu-shahi-kheer',
      original_name: 'شاہی کھیر',
      english_name: 'Shahi kheer rice pudding',
      price: '300 PKR',
      listed_ingredients: ['milk', 'basmati rice', 'sugar', 'cardamom'],
      unlisted_components: ['garnish text partly unreadable (crushed nuts or silver leaf)'],
      kitchen_question_native:
        'کھیر کے اوپر ڈالی جانے والی سجاوٹ میں کون سے میوے شامل ہیں؟ کیا اس میں مونگ پھلی یا کٹے ہوئے دانے تو نہیں؟',
      kitchen_question_english:
        'Which nuts or toppings are sprinkled on this kheer, and does it include peanuts or shared nut crush?',
      confidence: 0.72,
      readable: false,
    },
    {
      id: 'urdu-peanut-halwa',
      original_name: 'مونگ پھلی چکی و حلوہ',
      english_name: 'Roasted peanut brittle & halwa',
      price: '450 PKR',
      listed_ingredients: ['roasted peanuts', 'jaggery', 'cardamom'],
      unlisted_components: ['ghee'],
      kitchen_question_native:
        'اس مٹھائی میں مونگ پھلی واضح طور پر شامل ہے، براہِ کرم اس سے مکمل پرہیز کریں۔',
      kitchen_question_english:
        'This dessert explicitly lists roasted peanuts and must be avoided completely.',
      confidence: 0.95,
      readable: true,
    },
    {
      id: 'urdu-peanut-chutney-skewers',
      original_name: 'چکن سٹے مع مونگ پھلی چٹنی',
      english_name: 'Grilled chicken skewers with peanut chutney',
      price: '550 PKR',
      listed_ingredients: ['chicken', 'crushed peanuts', 'chili', 'lemon'],
      unlisted_components: ['cooking oil'],
      kitchen_question_native:
        'اس ڈش میں پسی ہوئی مونگ پھلی کی چٹنی شامل ہے؛ کیا اسے الگ گرل پر بنا چٹنی کے تیار کیا جا سکتا ہے؟',
      kitchen_question_english:
        'This dish includes crushed peanuts in the chutney. Avoid unless prepared completely separately.',
      confidence: 0.94,
      readable: true,
    },
  ],
};
