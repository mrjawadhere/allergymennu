import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getVerdictToneSpec,
  isAlertableVerdict,
  pickMenuSummaryAlertVerdict,
  type AlertTonePreset,
} from './verdictAlerts';

const PRESETS: AlertTonePreset[] = ['high-clarity', 'noisy-venue', 'soft-chime'];

test('only Avoid and Ask verdicts trigger alert tones (Safe stays quiet)', () => {
  assert.equal(isAlertableVerdict('Avoid'), true);
  assert.equal(isAlertableVerdict('Ask'), true);
  assert.equal(isAlertableVerdict('Safe'), false);
});

test('menu summary prioritizes Avoid over Ask and ignores Safe-only menus', () => {
  assert.equal(pickMenuSummaryAlertVerdict({ Avoid: 2, Ask: 4 }), 'Avoid');
  assert.equal(pickMenuSummaryAlertVerdict({ Avoid: 0, Ask: 3 }), 'Ask');
  assert.equal(pickMenuSummaryAlertVerdict({ Avoid: 0, Ask: 0 }), null);
});

test('every preset defines distinct Avoid (descending/urgent) vs Ask (ascending) frequency patterns', () => {
  for (const preset of PRESETS) {
    const avoidSpec = getVerdictToneSpec('Avoid', preset);
    const askSpec = getVerdictToneSpec('Ask', preset);

    assert.ok(avoidSpec.steps.length >= 2, `${preset} Avoid needs >=2 tone pulses`);
    assert.ok(askSpec.steps.length >= 2, `${preset} Ask needs >=2 tone pulses`);

    // Avoid ends lower in pitch than it starts (urgent drop)
    const avoidFirst = avoidSpec.steps[0].frequencyHz;
    const avoidLast = avoidSpec.steps[avoidSpec.steps.length - 1].frequencyHz;
    assert.ok(
      avoidLast < avoidFirst,
      `${preset} Avoid should descend in pitch (${avoidFirst} -> ${avoidLast})`
    );

    // Ask rises in pitch from first to last note (inquisitive cue)
    const askFirst = askSpec.steps[0].frequencyHz;
    const askLast = askSpec.steps[askSpec.steps.length - 1].frequencyHz;
    assert.ok(
      askLast > askFirst,
      `${preset} Ask should ascend in pitch (${askFirst} -> ${askLast})`
    );

    // Total durations stay crisp and audible (250ms–800ms)
    assert.ok(avoidSpec.totalDurationMs >= 250 && avoidSpec.totalDurationMs <= 800);
    assert.ok(askSpec.totalDurationMs >= 250 && askSpec.totalDurationMs <= 800);

    // Non-overlapping step delays strictly increase
    for (let i = 1; i < avoidSpec.steps.length; i++) {
      assert.ok(avoidSpec.steps[i].delaySec > avoidSpec.steps[i - 1].delaySec);
    }
    for (let i = 1; i < askSpec.steps.length; i++) {
      assert.ok(askSpec.steps[i].delaySec > askSpec.steps[i - 1].delaySec);
    }
  }
});

test('noisy-venue preset produces higher peak frequencies than soft-chime for noisy environments', () => {
  const noisyAvoid = getVerdictToneSpec('Avoid', 'noisy-venue');
  const softAvoid = getVerdictToneSpec('Avoid', 'soft-chime');
  assert.ok(noisyAvoid.steps[0].frequencyHz > softAvoid.steps[0].frequencyHz);

  const noisyAsk = getVerdictToneSpec('Ask', 'noisy-venue');
  const softAsk = getVerdictToneSpec('Ask', 'soft-chime');
  assert.ok(noisyAsk.steps[1].frequencyHz > softAsk.steps[1].frequencyHz);
});
