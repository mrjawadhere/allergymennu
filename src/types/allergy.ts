export type SeverityLevel = 'anaphylactic' | 'high' | 'moderate' | 'intolerance';

export type PhotoQuality = 'clear' | 'blurry' | 'glare' | 'unreadable';

export type SafetyStatus = 'Safe' | 'Ask' | 'Avoid';

export interface AllergyProfile {
  dinerName: string;
  allergyText: string;
  severity: SeverityLevel;
  carriesEpiPen: boolean;
  strictCrossContact: boolean;
  updatedAt: string;
}

export interface AllergenFamily {
  id: string;
  label: string;
  displayPlural: string;
  synonyms: string[];
  commonHiddenSources: string[];
  nativeHints: string[];
}

export interface ParsedAllergyResult {
  rawText: string;
  recognizedFamilies: AllergenFamily[];
  matchedSynonyms: string[];
  unrecognizedTerms: string[];
  isRecognized: boolean;
  primaryLabel: string;
}

export interface ExtractedDish {
  id: string;
  original_name: string;
  english_name: string;
  price: string | null;
  listed_ingredients: string[];
  unlisted_components: string[];
  kitchen_question_native: string;
  kitchen_question_english: string;
  confidence: number;
  readable: boolean;
}

export interface MenuExtractionResult {
  detected_language: string;
  photo_quality: PhotoQuality;
  dishes: ExtractedDish[];
  isSample?: boolean;
  restaurantNote?: string;
}

export interface DishEvaluation {
  dish: ExtractedDish;
  verdict: SafetyStatus;
  reason: string;
  matchedIngredients: string[];
  askFactors: string[];
}

export interface MenuSafetyReport {
  detectedLanguage: string;
  photoQuality: PhotoQuality;
  isSample: boolean;
  parsedAllergy: ParsedAllergyResult;
  evaluations: DishEvaluation[];
  counts: {
    all: number;
    Safe: number;
    Ask: number;
    Avoid: number;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  kitchenPhraseNative?: string;
  kitchenPhraseEnglish?: string;
}

export interface WaiterCardTranslation {
  languageCode: string;
  languageName: string;
  nativeName: string;
  speechLocale: string;
  nativeMessage: string;
  englishMessage: string;
  isMachineTranslated: boolean;
}

export interface DiagnosticTestResult {
  id: string;
  name: string;
  passed: boolean;
  details: string;
}
