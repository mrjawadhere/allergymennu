import type { MenuExtractionResult, WaiterCardTranslation } from '../types/allergy';
import { SAMPLE_URDU_WAITER_CARD } from './sampleUrduMenu';

export const SAMPLE_THAI_MENU_IMAGE = '/src/assets/images/sample_thai_menu_1796808889062.jpg';

export const SAFETY_DISCLAIMER =
  'Menu scan is a guide. Confirm ingredients and cross-contact with the kitchen.';

export const SAMPLE_DATA_NOTICE =
  'Illustrative sample data. Not a real restaurant, not verified.';

export const MACHINE_TRANSLATION_NOTICE =
  'Machine translated. Ask a local to double-check.';

export const SAMPLE_THAI_MENU: MenuExtractionResult = {
  detected_language: 'Thai',
  photo_quality: 'clear',
  isSample: true,
  restaurantNote: 'Sample Bangkok street-cafe menu',
  dishes: [
    {
      id: 'sample-jasmine-rice',
      original_name: 'ข้าวหอมมะลิ',
      english_name: 'Jasmine rice',
      price: '25 THB',
      listed_ingredients: ['steamed jasmine rice', 'water'],
      unlisted_components: [],
      kitchen_question_native:
        'ข้าวสวยจานนี้หุงด้วยน้ำเปล่าอย่างเดียวใช่ไหมครับ และมีโอกาสปนเปื้อนถั่วลิสงจากอุปกรณ์หรือไม่ครับ',
      kitchen_question_english:
        'Is this rice steamed with plain water only, and could it have cross-contact with peanuts from utensils?',
      confidence: 0.98,
      readable: true,
    },
    {
      id: 'sample-fruit-plate',
      original_name: 'ผลไม้รวม',
      english_name: 'Fresh fruit plate',
      price: '60 THB',
      listed_ingredients: ['watermelon', 'pineapple', 'papaya'],
      unlisted_components: [],
      kitchen_question_native:
        'ผลไม้จานนี้ใช้มีดและเขียงแยกจากอาหารที่มีถั่วลิสงหรือพริกเกลือผสมถั่วไหมครับ',
      kitchen_question_english:
        'Is this fruit cut using a knife and board separate from dishes containing peanuts or dipping mixes?',
      confidence: 0.96,
      readable: true,
    },
    {
      id: 'sample-green-curry',
      original_name: 'แกงเขียวหวาน',
      english_name: 'Green curry',
      price: '120 THB',
      listed_ingredients: ['chicken', 'coconut milk', 'Thai eggplant', 'sweet basil'],
      unlisted_components: ['green curry paste (unlisted spices/thickeners)', 'cooking oil'],
      kitchen_question_native:
        'พริกแกงเขียวหวานและน้ำมันที่ใช้ผัดมีส่วนผสมของถั่วลิสงหรือน้ำมันถั่วลิสงไหมครับ',
      kitchen_question_english:
        'Do the green curry paste or cooking oil used in this curry contain peanuts or peanut oil?',
      confidence: 0.91,
      readable: true,
    },
    {
      id: 'sample-morning-glory',
      original_name: 'ผัดผักบุ้งไฟแดง',
      english_name: 'Stir-fried morning glory',
      price: '90 THB',
      listed_ingredients: ['morning glory', 'garlic', 'red chili'],
      unlisted_components: ['cooking oil', 'stir-fry sauce'],
      kitchen_question_native:
        'ผัดผักบุ้งจานนี้ใช้น้ำมันอะไรผัดครับ เป็นน้ำมันถั่วลิสงหรือไม่ และกระทะล้างก่อนผัดไหมครับ',
      kitchen_question_english:
        'What cooking oil is used for this stir-fry—is it peanut oil—and is the wok washed before cooking?',
      confidence: 0.89,
      readable: true,
    },
    {
      id: 'sample-tom-yum',
      original_name: 'ต้มยำกุ้ง',
      english_name: 'Tom yum with prawns',
      price: '160 THB',
      listed_ingredients: ['prawns', 'lemongrass', 'galangal', 'kaffir lime leaf', 'lime juice'],
      unlisted_components: ['chili paste (nam prik pao)'],
      kitchen_question_native:
        'น้ำพริกเผาในต้มยำกุ้งมีส่วนผสมของถั่วลิสงหรือน้ำมันถั่วลิสงหรือไม่ครับ',
      kitchen_question_english:
        'Does the roasted chili paste in this Tom Yum contain any peanuts or peanut oil?',
      confidence: 0.92,
      readable: true,
    },
    {
      id: 'sample-mango-sticky-rice',
      original_name: 'ข้าวเหนียวมะม่วง',
      english_name: 'Mango sticky rice',
      price: '110 THB',
      listed_ingredients: ['ripe mango', 'glutinous rice', 'coconut cream'],
      unlisted_components: ['topping text partly unreadable (crispy mung beans or crushed nuts)'],
      kitchen_question_native:
        'ของโรยหน้าข้าวเหนียวมะม่วงเป็นถั่วเขียวซีกทอดใช่ไหมครับ มีถั่วลิสงหรือถั่วชนิดอื่นปนไหมครับ',
      kitchen_question_english:
        'Is the crispy topping split mung beans, and does it contain any peanuts or other nuts?',
      confidence: 0.71,
      readable: false,
    },
    {
      id: 'sample-pad-thai',
      original_name: 'ผัดไทย',
      english_name: 'Pad Thai',
      price: '100 THB',
      listed_ingredients: ['rice noodles', 'egg', 'bean sprouts', 'crushed peanuts', 'tamarind sauce'],
      unlisted_components: ['cooking oil'],
      kitchen_question_native:
        'เมนูนี้มีถั่วลิสงเป็นส่วนประกอบหลัก ขอหลีกเลี่ยงหรือถามว่าทางร้านแยกกระทะทำแบบไม่มีถั่วได้ไหมครับ',
      kitchen_question_english:
        'This dish lists crushed peanuts. Can it be avoided, or prepared in a clean pan with zero peanuts?',
      confidence: 0.95,
      readable: true,
    },
    {
      id: 'sample-som-tum',
      original_name: 'ส้มตำไทย',
      english_name: 'Papaya salad',
      price: '80 THB',
      listed_ingredients: ['green papaya', 'cherry tomatoes', 'long beans', 'roasted peanuts', 'dried shrimp'],
      unlisted_components: [],
      kitchen_question_native:
        'ส้มตำไทยมีถั่วลิสงคั่วและตำในครกเดียวกัน ถ้าจะสั่งต้องล้างครกให้สะอาดและไม่ใส่ถั่วลิสงเลยได้ไหมครับ',
      kitchen_question_english:
        'Thai papaya salad includes roasted peanuts pounded in a shared mortar. Can the mortar be scrubbed clean?',
      confidence: 0.94,
      readable: true,
    },
  ],
};

export const SAMPLE_THAI_WAITER_CARD =
  'ฉันแพ้ถั่วลิสง (รวมถึงน้ำมันถั่วลิสง) กรุณาตรวจสอบส่วนผสมทั้งหมด รวมถึงพริกแกง ซอส น้ำมัน และเครื่องปรุงแต่งหน้า และช่วยบอกด้วยว่ามีการปนเปื้อนข้ามจากกระทะ น้ำมัน หรืออุปกรณ์ที่ใช้ร่วมกันหรือไม่ ถ้าไม่แน่ใจ กรุณาบอกตามตรงนะครับ/คะ ขอบคุณมากครับ/ค่ะ';

export const WAITER_CARD_LANGUAGES = [
  { code: 'th', name: 'Thai', nativeName: 'ภาษาไทย', speechLocale: 'th-TH' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', speechLocale: 'ur-PK' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', speechLocale: 'ja-JP' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', speechLocale: 'es-ES' },
  { code: 'fr', name: 'French', nativeName: 'Français', speechLocale: 'fr-FR' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', speechLocale: 'it-IT' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', speechLocale: 'ko-KR' },
  { code: 'zh', name: 'Mandarin', nativeName: '中文', speechLocale: 'zh-CN' },
] as const;

export function buildSampleWaiterCard(
  allergyText: string,
  languageCode: string,
  strictCrossContact: boolean,
  carriesEpiPen: boolean,
  dinerName?: string
): WaiterCardTranslation {
  const isPeanut = allergyText.toLowerCase().includes('peanut');

  const englishBase = `I have a serious allergy to ${allergyText || 'specific allergens'}. Please check every ingredient including curry pastes, sauces, cooking oils, and garnishes.${
    strictCrossContact
      ? ' Please also tell me if there is cross-contact from shared woks, frying oil, or utensils.'
      : ''
  }${
    carriesEpiPen ? ' I carry an epinephrine auto-injector for emergencies.' : ''
  } If you are not sure, please tell me honestly. Thank you very much.`;

  const personalizedEnglish = dinerName?.trim()
    ? `Guest: ${dinerName.trim()}. ${englishBase}`
    : englishBase;

  if (isPeanut && languageCode === 'th') {
    return {
      languageCode: 'th',
      languageName: 'Thai',
      nativeName: 'ภาษาไทย',
      speechLocale: 'th-TH',
      nativeMessage: SAMPLE_THAI_WAITER_CARD,
      englishMessage: personalizedEnglish,
      isMachineTranslated: false,
    };
  }

  if (isPeanut && languageCode === 'ur') {
    return {
      languageCode: 'ur',
      languageName: 'Urdu',
      nativeName: 'اردو',
      speechLocale: 'ur-PK',
      nativeMessage: SAMPLE_URDU_WAITER_CARD,
      englishMessage: personalizedEnglish,
      isMachineTranslated: false,
    };
  }

  const langMeta =
    WAITER_CARD_LANGUAGES.find((l) => l.code === languageCode) ?? WAITER_CARD_LANGUAGES[0];

  const fallbackTemplates: Record<string, string> = {
    th: `ฉันแพ้${allergyText} กรุณาตรวจสอบส่วนผสมทั้งหมด รวมถึงพริกแกง ซอส น้ำมัน และเครื่องปรุงแต่งหน้า และช่วยบอกด้วยว่ามีการปนเปื้อนข้ามจากกระทะ น้ำมัน หรืออุปกรณ์ที่ใช้ร่วมกันหรือไม่ ถ้าไม่แน่ใจ กรุณาบอกตามตรงนะครับ/คะ ขอบคุณมากครับ/ค่ะ`,
    ur: `مجھے "${allergyText}" سے شدید الرجی ہے۔ براہِ کرم تمام اجزاء بشمول مصالحہ جات، چٹنی، کھانے کا تیل اور اوپر کی سجاوٹ اچھی طرح چیک کریں، اور یہ بھی بتائیں کہ آیا مشترکہ کڑاہی، تیل یا برتنوں سے کراس کنٹیمینیشن کا خطرہ تو نہیں ہے۔ اگر آپ کو یقین نہ ہو تو براہِ کرم صاف بتا دیں۔ بہت شکریہ۔`,
    ja: `私は「${allergyText}」の重度の食物アレルギーがあります。ソース、調理油、だし、トッピングを含むすべての原材料をご確認いただけますか。共有の調理器具や揚げ油によるコンタミネーションの可能性も教えてください。確信が持てない場合は正直にお伝えください。ありがとうございます。`,
    es: `Tengo una alergia grave a: ${allergyText}. Por favor revise todos los ingredientes, incluidas salsas, aceites de cocina, caldos y guarniciones, e indíqueme si existe riesgo de contaminación cruzada en sartenes, freidoras o utensilios compartidos. Si no está seguro, por favor dígamelo con sinceridad. Muchas gracias.`,
    fr: `Je souffre d'une allergie grave à : ${allergyText}. Veuillez vérifier tous les ingrédients, y compris les sauces, huiles de cuisson, bouillons et garnitures, et m'indiquer s'il existe un risque de contamination croisée avec les poêles, friteuses ou ustensiles partagés. En cas de doute, merci de me le dire franchement. Merci beaucoup.`,
    it: `Ho una grave allergia a: ${allergyText}. Per favore controlli tutti gli ingredienti, comprese salse, oli di cottura, brodi e guarnizioni, e mi informi se c'è rischio di contaminazione crociata con padelle, friggitrici o utensili condivisi. Se non è sicuro, per favore me lo dica sinceramente. Grazie mille.`,
    ko: `저는 '${allergyText}'에 대한 심각한 음식 알레르기가 있습니다. 소스, 식용유, 육수, 고명을 포함한 모든 재료를 확인해 주세요. 공용 팬, 튀김 기름 또는 조리 도구로 인한 교차 오염 가능성도 알려주시기 바랍니다. 확실하지 않다면 솔직하게 말씀해 주세요. 감사합니다.`,
    zh: `我对「${allergyText}」有严重食物过敏。请帮我确认所有食材，包括酱汁、食用油、高汤和配料，并告知是否存在共用炒锅、油锅或厨具造成的交叉污染。如果不确定，请如实告诉我。非常感谢。`,
  };

  return {
    languageCode: langMeta.code,
    languageName: langMeta.name,
    nativeName: langMeta.nativeName,
    speechLocale: langMeta.speechLocale,
    nativeMessage: fallbackTemplates[langMeta.code] ?? fallbackTemplates.th,
    englishMessage: personalizedEnglish,
    isMachineTranslated: true,
  };
}
