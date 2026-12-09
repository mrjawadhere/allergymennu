import { ALLERGEN_FAMILIES, ALLERGY_STOP_WORDS } from '../data/allergenDictionary';
import type {
  AllergenFamily,
  AllergyProfile,
  DishEvaluation,
  ExtractedDish,
  MenuExtractionResult,
  MenuSafetyReport,
  ParsedAllergyResult,
  PhotoQuality,
  SafetyStatus,
} from '../types/allergy';

const FORBIDDEN_PHRASES_REGEX = /\b(completely\s+safe|100%\s+safe|guaranteed(\s+safe)?)\b/gi;

export function sanitizeSafetyCopy(text: string): string {
  return text.replace(FORBIDDEN_PHRASES_REGEX, 'no listed allergen detected');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsTerm(haystack: string, needle: string): boolean {
  const normalizedHaystack = haystack.toLowerCase().trim();
  const normalizedNeedle = needle.toLowerCase().trim();
  if (!normalizedHaystack || !normalizedNeedle) {
    return false;
  }

  // Non-ASCII scripts (e.g., Thai) do not use space-separated word boundaries
  if (/[^\u0000-\u007F]/.test(normalizedNeedle)) {
    return normalizedHaystack.includes(normalizedNeedle);
  }

  const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(normalizedNeedle)}([^a-z0-9]|$)`, 'i');
  return pattern.test(normalizedHaystack);
}

export function parseAllergyInput(rawText: string): ParsedAllergyResult {
  const trimmed = (rawText ?? '').trim();
  if (!trimmed) {
    return {
      rawText: '',
      recognizedFamilies: [],
      matchedSynonyms: [],
      unrecognizedTerms: [],
      isRecognized: false,
      primaryLabel: 'specified allergen',
    };
  }

  const normalized = trimmed.toLowerCase();
  const matchedFamiliesMap = new Map<string, AllergenFamily>();
  const matchedSynonymsSet = new Set<string>();

  // Sort synonyms longest-first so multi-word phrases (e.g. "peanut oil") match before single tokens
  const familyEntries = ALLERGEN_FAMILIES.flatMap((family) =>
    family.synonyms.map((syn) => ({ family, syn }))
  ).sort((a, b) => b.syn.length - a.syn.length);

  let remainder = normalized;

  for (const { family, syn } of familyEntries) {
    if (containsTerm(normalized, syn)) {
      matchedFamiliesMap.set(family.id, family);
      for (const famSyn of family.synonyms) {
        matchedSynonymsSet.add(famSyn);
      }
      if (/[^\u0000-\u007F]/.test(syn)) {
        remainder = remainder.split(syn.toLowerCase()).join(' ');
      } else {
        const stripRegex = new RegExp(
          `(^|[^a-z0-9])${escapeRegExp(syn.toLowerCase())}(?=[^a-z0-9]|$)`,
          'gi'
        );
        remainder = remainder.replace(stripRegex, ' ');
      }
    }
  }

  // Inspect remaining tokens to detect unrecognized terms like "blorp"
  const remainingTokens = remainder
    .split(/[\s,;/()]+/)
    .map((token) => token.replace(/^[^a-z0-9\u0E00-\u0E7F]+|[^a-z0-9\u0E00-\u0E7F]+$/gi, '').trim())
    .filter(Boolean);

  const unrecognizedTerms: string[] = [];
  for (const token of remainingTokens) {
    if (ALLERGY_STOP_WORDS.has(token)) {
      continue;
    }
    if (!unrecognizedTerms.includes(token)) {
      unrecognizedTerms.push(token);
    }
  }

  const recognizedFamilies = Array.from(matchedFamiliesMap.values());
  const isRecognized = recognizedFamilies.length > 0 && unrecognizedTerms.length === 0;
  const primaryLabel =
    recognizedFamilies.length > 0
      ? recognizedFamilies.map((f) => f.displayPlural).join(', ')
      : trimmed;

  return {
    rawText: trimmed,
    recognizedFamilies,
    matchedSynonyms: Array.from(matchedSynonymsSet),
    unrecognizedTerms,
    isRecognized,
    primaryLabel,
  };
}

function isMalformedDish(dish: ExtractedDish): string | null {
  if (!dish || typeof dish !== 'object') {
    return 'Malformed dish entry';
  }
  if (typeof dish.original_name !== 'string' || !dish.original_name.trim()) {
    return 'Missing original dish name';
  }
  if (typeof dish.english_name !== 'string' || !dish.english_name.trim()) {
    return 'Missing English dish translation';
  }
  if (!Array.isArray(dish.listed_ingredients)) {
    return 'Missing listed ingredients array';
  }
  if (!Array.isArray(dish.unlisted_components)) {
    return 'Missing unlisted components array';
  }
  if (typeof dish.confidence !== 'number' || Number.isNaN(dish.confidence)) {
    return 'Missing confidence score';
  }
  if (typeof dish.readable !== 'boolean') {
    return 'Missing readability flag';
  }
  return null;
}

export function evaluateDishSafety(
  dish: ExtractedDish,
  photoQuality: PhotoQuality,
  profile: Pick<AllergyProfile, 'allergyText'>
): DishEvaluation {
  const parsedAllergy = parseAllergyInput(profile.allergyText);
  const malformedReason = isMalformedDish(dish);

  if (malformedReason) {
    return {
      dish,
      verdict: 'Ask',
      reason: sanitizeSafetyCopy(`Incomplete dish extraction (${malformedReason}). Confirm with staff.`),
      matchedIngredients: [],
      askFactors: [malformedReason],
    };
  }

  // 1. Check AVOID: user's allergen or synonym/derivative appears in listed_ingredients
  const matchedIngredients: string[] = [];
  if (parsedAllergy.recognizedFamilies.length > 0) {
    for (const ingredient of dish.listed_ingredients) {
      if (typeof ingredient !== 'string') continue;
      const isMatch = parsedAllergy.matchedSynonyms.some((syn) =>
        containsTerm(ingredient, syn)
      );
      if (isMatch) {
        matchedIngredients.push(ingredient);
      }
    }
  } else if (parsedAllergy.rawText.trim()) {
    for (const ingredient of dish.listed_ingredients) {
      if (typeof ingredient !== 'string') continue;
      if (containsTerm(ingredient, parsedAllergy.rawText)) {
        matchedIngredients.push(ingredient);
      }
    }
  }

  if (matchedIngredients.length > 0) {
    return {
      dish,
      verdict: 'Avoid',
      reason: sanitizeSafetyCopy(
        `Contains ${matchedIngredients.join(', ')} in listed ingredients.`
      ),
      matchedIngredients,
      askFactors: [],
    };
  }

  // 2. Check ASK conditions (any doubt, unlisted component, low confidence, unreadable, poor photo, unrecognized allergen)
  const askFactors: string[] = [];

  if (!parsedAllergy.isRecognized) {
    if (!parsedAllergy.rawText) {
      askFactors.push('No allergy profile entered');
    } else if (parsedAllergy.unrecognizedTerms.length > 0) {
      askFactors.push(
        `Unrecognized allergen term (${parsedAllergy.unrecognizedTerms.join(', ')})`
      );
    } else {
      askFactors.push('Allergy could not be matched to a known allergen dictionary');
    }
  }

  if (photoQuality !== 'clear') {
    askFactors.push(`Photo quality is ${photoQuality}`);
  }

  if (!dish.readable) {
    askFactors.push('Portions of the dish text are unreadable');
  }

  if (dish.confidence < 0.75) {
    askFactors.push(`Low OCR confidence (${Math.round(dish.confidence * 100)}%)`);
  }

  const nonEmptyUnlisted = dish.unlisted_components.filter(
    (c) => typeof c === 'string' && c.trim().length > 0
  );
  if (nonEmptyUnlisted.length > 0) {
    askFactors.push(`Unlisted components: ${nonEmptyUnlisted.join(', ')}`);
  }

  if (askFactors.length > 0) {
    let crispReason: string;
    if (!parsedAllergy.isRecognized) {
      crispReason =
        parsedAllergy.unrecognizedTerms.length > 0
          ? `Cannot auto-clear "${parsedAllergy.unrecognizedTerms.join(', ')}" safely. Ask the kitchen directly.`
          : 'Allergen not recognized by safety rules. Confirm every ingredient with staff.';
    } else if (photoQuality !== 'clear') {
      crispReason = `Menu photo is ${photoQuality}. Ask staff to verify ingredients directly.`;
    } else if (!dish.readable || dish.confidence < 0.75) {
      crispReason = 'Menu text is partly unreadable or uncertain. Confirm all ingredients with staff.';
    } else {
      const firstComponent = nonEmptyUnlisted[0];
      const formattedComponent =
        firstComponent.charAt(0).toUpperCase() + firstComponent.slice(1);
      crispReason = `${formattedComponent} not listed on menu. Ask about hidden ingredients.`;
    }

    return {
      dish,
      verdict: 'Ask',
      reason: sanitizeSafetyCopy(crispReason),
      matchedIngredients: [],
      askFactors,
    };
  }

  // 3. SAFE: ONLY when photo_quality === 'clear', readable === true, confidence >= 0.75,
  // allergen recognized, zero matches in listed_ingredients, and unlisted_components empty.
  return {
    dish,
    verdict: 'Safe',
    reason: sanitizeSafetyCopy(
      `No ${parsedAllergy.primaryLabel} in the listed ingredients. Kitchen practices still unknown.`
    ),
    matchedIngredients: [],
    askFactors: [],
  };
}

const VERDICT_SORT_ORDER: Record<SafetyStatus, number> = {
  Safe: 0,
  Ask: 1,
  Avoid: 2,
};

export function evaluateMenuSafety(
  extraction: MenuExtractionResult,
  profile: Pick<AllergyProfile, 'allergyText'>
): MenuSafetyReport {
  const parsedAllergy = parseAllergyInput(profile.allergyText);
  const photoQuality: PhotoQuality =
    extraction.photo_quality === 'clear' ||
    extraction.photo_quality === 'blurry' ||
    extraction.photo_quality === 'glare' ||
    extraction.photo_quality === 'unreadable'
      ? extraction.photo_quality
      : 'unreadable';

  const dishes = Array.isArray(extraction.dishes) ? extraction.dishes : [];
  const rawEvaluations = dishes.map((dish) =>
    evaluateDishSafety(dish, photoQuality, profile)
  );

  // Sort Safe first, then Ask, then Avoid (stable within verdict bucket)
  const evaluations = [...rawEvaluations].sort(
    (a, b) => VERDICT_SORT_ORDER[a.verdict] - VERDICT_SORT_ORDER[b.verdict]
  );

  const counts = {
    all: evaluations.length,
    Safe: evaluations.filter((e) => e.verdict === 'Safe').length,
    Ask: evaluations.filter((e) => e.verdict === 'Ask').length,
    Avoid: evaluations.filter((e) => e.verdict === 'Avoid').length,
  };

  return {
    detectedLanguage: extraction.detected_language || 'Unknown',
    photoQuality,
    isSample: Boolean(extraction.isSample),
    parsedAllergy,
    evaluations,
    counts,
  };
}
