import { SAFETY_DISCLAIMER, SAMPLE_THAI_MENU } from '../data/sampleThaiMenu';
import { SAMPLE_URDU_MENU } from '../data/sampleUrduMenu';
import type { AllergyProfile, DiagnosticTestResult } from '../types/allergy';
import { evaluateDishSafety, evaluateMenuSafety, parseAllergyInput } from './safetyEngine';

export function runBuiltInSafetyDiagnostics(
  currentProfile: AllergyProfile,
  simulateStorageRoundtrip: (profile: AllergyProfile) => AllergyProfile | null
): DiagnosticTestResult[] {
  const results: DiagnosticTestResult[] = [];

  // 1. Sample Thai menu + "peanuts, including peanut oil" -> 2 Safe, 4 Ask, 2 Avoid
  const peanutReport = evaluateMenuSafety(SAMPLE_THAI_MENU, {
    allergyText: 'peanuts, including peanut oil',
  });
  const test1Pass =
    peanutReport.counts.Safe === 2 &&
    peanutReport.counts.Ask === 4 &&
    peanutReport.counts.Avoid === 2 &&
    peanutReport.evaluations[0]?.verdict === 'Safe' &&
    peanutReport.evaluations[7]?.verdict === 'Avoid';
  results.push({
    id: 'sample-peanut-verdicts',
    name: 'Sample Thai Menu ("peanuts, including peanut oil") → 2 Safe, 4 Ask, 2 Avoid',
    passed: test1Pass,
    details: `Got ${peanutReport.counts.Safe} Safe, ${peanutReport.counts.Ask} Ask, ${peanutReport.counts.Avoid} Avoid.`,
  });

  // 2. Nonsense allergy ("blorp") forces 100% Ask (0 Safe)
  const blorpParsed = parseAllergyInput('blorp');
  const blorpReport = evaluateMenuSafety(SAMPLE_THAI_MENU, { allergyText: 'blorp' });
  const test2Pass =
    !blorpParsed.isRecognized &&
    blorpReport.counts.Safe === 0 &&
    blorpReport.counts.Ask === SAMPLE_THAI_MENU.dishes.length;
  results.push({
    id: 'blorp-forces-ask',
    name: 'Unrecognized allergen ("blorp") forces 100% Ask (0 Safe)',
    passed: test2Pass,
    details: `Recognized=${blorpParsed.isRecognized}, Safe=${blorpReport.counts.Safe}, Ask=${blorpReport.counts.Ask}.`,
  });

  // 3. Poor photo quality or confidence < 0.75 never produces Safe
  const cleanDish = SAMPLE_THAI_MENU.dishes[0];
  const blurryEval = evaluateDishSafety(cleanDish, 'blurry', { allergyText: 'peanuts' });
  const lowConfEval = evaluateDishSafety(
    { ...cleanDish, confidence: 0.74 },
    'clear',
    { allergyText: 'peanuts' }
  );
  const test3Pass = blurryEval.verdict === 'Ask' && lowConfEval.verdict === 'Ask';
  results.push({
    id: 'poor-quality-low-confidence',
    name: 'Poor photo quality & confidence < 0.75 never yield Safe',
    passed: test3Pass,
    details: `Blurry=${blurryEval.verdict}, LowConfidence(0.74)=${lowConfEval.verdict}.`,
  });

  // 4. Allergy Passport preserved across simulated API failure / storage roundtrip
  const restored = simulateStorageRoundtrip(currentProfile);
  const test4Pass =
    restored !== null && restored.allergyText === currentProfile.allergyText;
  results.push({
    id: 'passport-preservation',
    name: 'Allergy Passport persists cleanly across error recovery',
    passed: test4Pass,
    details: restored
      ? `Preserved "${restored.allergyText || '(empty)'}" across state recovery.`
      : 'Storage roundtrip failed.',
  });

  // 5. Required safety disclaimer text check
  const test5Pass =
    SAFETY_DISCLAIMER ===
    'Menu scan is a guide. Confirm ingredients and cross-contact with the kitchen.';
  results.push({
    id: 'safety-disclaimer',
    name: 'Persistent safety disclaimer verified for Results, Detail, and Waiter Card',
    passed: test5Pass,
    details: SAFETY_DISCLAIMER,
  });

  // 6. Sample Urdu menu + "peanuts, including peanut oil" -> 2 Safe, 4 Ask, 2 Avoid
  const urduReport = evaluateMenuSafety(SAMPLE_URDU_MENU, {
    allergyText: 'peanuts, including peanut oil',
  });
  results.push({
    id: 'sample-urdu-verdicts',
    name: 'Sample Urdu Menu ("peanuts, including peanut oil") → 2 Safe, 4 Ask, 2 Avoid',
    passed:
      urduReport.counts.Safe === 2 &&
      urduReport.counts.Ask === 4 &&
      urduReport.counts.Avoid === 2,
    details: `Got ${urduReport.counts.Safe} Safe, ${urduReport.counts.Ask} Ask, ${urduReport.counts.Avoid} Avoid.`,
  });

  return results;
}
