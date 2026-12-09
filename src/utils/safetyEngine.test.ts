import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_THAI_MENU,
  SAMPLE_THAI_WAITER_CARD,
  SAFETY_DISCLAIMER,
  buildSampleWaiterCard,
} from '../data/sampleThaiMenu';
import { SAMPLE_URDU_MENU, SAMPLE_URDU_WAITER_CARD } from '../data/sampleUrduMenu';
import {
  evaluateDishSafety,
  evaluateMenuSafety,
  parseAllergyInput,
  sanitizeSafetyCopy,
} from './safetyEngine';

test('Sample Thai menu + "peanuts, including peanut oil" returns exact 2 Safe, 4 Ask, 2 Avoid verdicts sorted Safe -> Ask -> Avoid', () => {
  const report = evaluateMenuSafety(SAMPLE_THAI_MENU, {
    allergyText: 'peanuts, including peanut oil',
  });

  assert.equal(report.counts.all, 8);
  assert.equal(report.counts.Safe, 2);
  assert.equal(report.counts.Ask, 4);
  assert.equal(report.counts.Avoid, 2);

  // Verify exact sort order
  const verdicts = report.evaluations.map((e) => e.verdict);
  assert.deepEqual(verdicts, ['Safe', 'Safe', 'Ask', 'Ask', 'Ask', 'Ask', 'Avoid', 'Avoid']);

  // Verify specific dishes
  const safeNames = report.evaluations
    .filter((e) => e.verdict === 'Safe')
    .map((e) => e.dish.english_name);
  assert.deepEqual(safeNames, ['Jasmine rice', 'Fresh fruit plate']);

  const avoidNames = report.evaluations
    .filter((e) => e.verdict === 'Avoid')
    .map((e) => e.dish.english_name);
  assert.deepEqual(avoidNames, ['Pad Thai', 'Papaya salad']);

  // Verify required Safe reason format
  for (const safeEval of report.evaluations.filter((e) => e.verdict === 'Safe')) {
    assert.match(
      safeEval.reason,
      /^No peanuts in the listed ingredients\. Kitchen practices still unknown\.$/
    );
  }
});

test('Nonsense allergy ("blorp") forces 100% of dishes to Ask (0 Safe)', () => {
  const parsed = parseAllergyInput('blorp');
  assert.equal(parsed.isRecognized, false);
  assert.deepEqual(parsed.unrecognizedTerms, ['blorp']);

  const report = evaluateMenuSafety(SAMPLE_THAI_MENU, {
    allergyText: 'blorp',
  });

  assert.equal(report.counts.Safe, 0);
  assert.equal(report.counts.Avoid, 0);
  assert.equal(report.counts.Ask, 8);
  for (const item of report.evaluations) {
    assert.equal(item.verdict, 'Ask');
  }
});

test('Poor photo quality or confidence < 0.75 never produces Safe', () => {
  const cleanDish = SAMPLE_THAI_MENU.dishes[0]; // Jasmine rice, normally Safe

  // Blurry photo forces Ask
  const blurryEval = evaluateDishSafety(cleanDish, 'blurry', {
    allergyText: 'peanuts',
  });
  assert.equal(blurryEval.verdict, 'Ask');

  // Glare photo forces Ask
  const glareEval = evaluateDishSafety(cleanDish, 'glare', {
    allergyText: 'peanuts',
  });
  assert.equal(glareEval.verdict, 'Ask');

  // Confidence < 0.75 forces Ask
  const lowConfidenceEval = evaluateDishSafety(
    { ...cleanDish, confidence: 0.74 },
    'clear',
    { allergyText: 'peanuts' }
  );
  assert.equal(lowConfidenceEval.verdict, 'Ask');

  // readable === false forces Ask
  const unreadableEval = evaluateDishSafety(
    { ...cleanDish, readable: false },
    'clear',
    { allergyText: 'peanuts' }
  );
  assert.equal(unreadableEval.verdict, 'Ask');
});

test('Synonym detection catches groundnut / arachis oil / satay in listed_ingredients', () => {
  const satayDish = {
    id: 'satay-test',
    original_name: 'หมูสะเต๊ะ',
    english_name: 'Pork satay skewers',
    price: '90 THB',
    listed_ingredients: ['pork', 'satay sauce', 'cucumber relish'],
    unlisted_components: [],
    kitchen_question_native: 'มีถั่วไหม',
    kitchen_question_english: 'Any peanuts?',
    confidence: 0.94,
    readable: true,
  };

  const result = evaluateDishSafety(satayDish, 'clear', {
    allergyText: 'peanuts, including peanut oil',
  });
  assert.equal(result.verdict, 'Avoid');
  assert.deepEqual(result.matchedIngredients, ['satay sauce']);
});

test('Safety guardrail never outputs forbidden certainty phrases and disclaimer is defined', () => {
  const sanitized = sanitizeSafetyCopy('This is 100% safe and completely safe and guaranteed.');
  assert.equal(/100%\s+safe|completely\s+safe|guaranteed/i.test(sanitized), false);
  assert.equal(
    SAFETY_DISCLAIMER,
    'Menu scan is a guide. Confirm ingredients and cross-contact with the kitchen.'
  );
  assert.ok(SAMPLE_THAI_WAITER_CARD.includes('ฉันแพ้ถั่วลิสง'));
});

test('Sample Urdu menu + "peanuts, including peanut oil" returns 2 Safe, 4 Ask, 2 Avoid and Urdu waiter card works', () => {
  const report = evaluateMenuSafety(SAMPLE_URDU_MENU, {
    allergyText: 'peanuts, including peanut oil',
  });
  assert.equal(report.detectedLanguage, 'Urdu');
  assert.equal(report.counts.all, 8);
  assert.equal(report.counts.Safe, 2);
  assert.equal(report.counts.Ask, 4);
  assert.equal(report.counts.Avoid, 2);

  const urduCard = buildSampleWaiterCard(
    'peanuts, including peanut oil',
    'ur',
    true,
    true,
    'Jawad Ahmed'
  );
  assert.equal(urduCard.languageCode, 'ur');
  assert.equal(urduCard.nativeMessage, SAMPLE_URDU_WAITER_CARD);
  assert.ok(urduCard.englishMessage.includes('Jawad Ahmed'));
});
