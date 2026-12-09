import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_GOOGLE_AI_MODEL,
  buildGemmaPrompt,
  extractJsonFromModelText,
  isGemmaModel,
  resolveGoogleAiApiKey,
  resolveGoogleAiModel,
} from './modelHelpers';

test('resolveGoogleAiApiKey prefers GEMINI_API_KEY and falls back to GOOGLE_API_KEY', () => {
  assert.equal(
    resolveGoogleAiApiKey({ GEMINI_API_KEY: ' key-1 ', GOOGLE_API_KEY: 'key-2' }),
    'key-1'
  );
  assert.equal(resolveGoogleAiApiKey({ GOOGLE_API_KEY: ' key-2 ' }), 'key-2');
  assert.equal(resolveGoogleAiApiKey({}), undefined);
});

test('resolveGoogleAiModel supports GOOGLE_AI_MODEL and GEMMA_MODEL overrides', () => {
  assert.equal(resolveGoogleAiModel({}), DEFAULT_GOOGLE_AI_MODEL);
  assert.equal(resolveGoogleAiModel({ GOOGLE_AI_MODEL: 'gemma-3-27b-it' }), 'gemma-3-27b-it');
  assert.equal(resolveGoogleAiModel({ GEMMA_MODEL: 'gemma-3-12b-it' }), 'gemma-3-12b-it');
  assert.equal(isGemmaModel('gemma-3-27b-it'), true);
  assert.equal(isGemmaModel('gemini-4-hydrogen'), false);
});

test('extractJsonFromModelText handles plain JSON, markdown fences, and prose wrappers', () => {
  assert.deepEqual(extractJsonFromModelText('{"ok":true,"dishes":[]}'), {
    ok: true,
    dishes: [],
  });

  const fenced = 'Here is the menu extraction:\n```json\n{"detected_language":"Urdu","dishes":[{"name":"Briyani {special}"}]}\n```';
  assert.deepEqual(extractJsonFromModelText(fenced), {
    detected_language: 'Urdu',
    dishes: [{ name: 'Briyani {special}' }],
  });

  const proseWrapped = 'Sure! {"answer":"Ask the chef about oil.","kitchenPhraseNative":null} Let me know if needed.';
  assert.deepEqual(extractJsonFromModelText(proseWrapped), {
    answer: 'Ask the chef about oil.',
    kitchenPhraseNative: null,
  });
});

test('buildGemmaPrompt combines system instruction and user prompt cleanly', () => {
  const prompt = buildGemmaPrompt('System rule 1.', 'User asks about dish.');
  assert.ok(prompt.includes('System rule 1.'));
  assert.ok(prompt.includes('User asks about dish.'));
  assert.ok(prompt.includes('Return ONLY raw valid JSON'));
});
