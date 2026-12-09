import type { SafetyStatus } from '../types/allergy';

export type AlertTonePreset = 'high-clarity' | 'noisy-venue' | 'soft-chime';
export type AlertableVerdict = Extract<SafetyStatus, 'Avoid' | 'Ask'>;

export interface ToneStep {
  frequencyHz: number;
  harmonicHz?: number;
  durationSec: number;
  delaySec: number;
  waveform: OscillatorType;
  peakGain: number;
}

export interface VerdictToneSpec {
  verdict: AlertableVerdict;
  preset: AlertTonePreset;
  label: string;
  description: string;
  steps: ToneStep[];
  totalDurationMs: number;
}

export const ALERT_PRESET_META: Record<
  AlertTonePreset,
  { label: string; hint: string }
> = {
  'high-clarity': {
    label: 'High-clarity',
    hint: 'Balanced dual-pitch cues designed to stay unmistakable in busy dining rooms.',
  },
  'noisy-venue': {
    label: 'Noisy venue boost',
    hint: 'Brighter, rapid harmonic pulses engineered to cut through loud markets and kitchens.',
  },
  'soft-chime': {
    label: 'Soft chime',
    hint: 'Discreet low-glare acoustic intervals for quiet cafes while preserving pitch contrast.',
  },
};

const TONE_TABLE: Record<
  AlertTonePreset,
  Record<AlertableVerdict, Omit<VerdictToneSpec, 'verdict' | 'preset' | 'totalDurationMs'>>
> = {
  'high-clarity': {
    Avoid: {
      label: 'Avoid warning (tri-drop alarm)',
      description: 'Three sharp descending pulses signaling a detected allergen.',
      steps: [
        {
          frequencyHz: 880,
          harmonicHz: 440,
          durationSec: 0.12,
          delaySec: 0,
          waveform: 'triangle',
          peakGain: 0.28,
        },
        {
          frequencyHz: 659.25,
          harmonicHz: 329.63,
          durationSec: 0.12,
          delaySec: 0.15,
          waveform: 'triangle',
          peakGain: 0.3,
        },
        {
          frequencyHz: 493.88,
          harmonicHz: 246.94,
          durationSec: 0.22,
          delaySec: 0.3,
          waveform: 'sawtooth',
          peakGain: 0.24,
        },
      ],
    },
    Ask: {
      label: 'Ask cue (rising double-ping)',
      description: 'Two bright rising tones prompting a quick question with staff.',
      steps: [
        {
          frequencyHz: 523.25,
          durationSec: 0.11,
          delaySec: 0,
          waveform: 'sine',
          peakGain: 0.22,
        },
        {
          frequencyHz: 698.46,
          durationSec: 0.17,
          delaySec: 0.14,
          waveform: 'triangle',
          peakGain: 0.22,
        },
      ],
    },
  },
  'noisy-venue': {
    Avoid: {
      label: 'Avoid siren pulse (high cut-through)',
      description: 'Rapid high-harmonic descending alarm for noisy street stalls.',
      steps: [
        {
          frequencyHz: 1174.66,
          harmonicHz: 587.33,
          durationSec: 0.1,
          delaySec: 0,
          waveform: 'square',
          peakGain: 0.22,
        },
        {
          frequencyHz: 880,
          harmonicHz: 440,
          durationSec: 0.1,
          delaySec: 0.12,
          waveform: 'square',
          peakGain: 0.24,
        },
        {
          frequencyHz: 1174.66,
          harmonicHz: 587.33,
          durationSec: 0.1,
          delaySec: 0.24,
          waveform: 'square',
          peakGain: 0.22,
        },
        {
          frequencyHz: 659.25,
          harmonicHz: 329.63,
          durationSec: 0.24,
          delaySec: 0.36,
          waveform: 'sawtooth',
          peakGain: 0.25,
        },
      ],
    },
    Ask: {
      label: 'Ask double-chime (bright cut-through)',
      description: 'Crisp high-mid double ping audible over restaurant chatter.',
      steps: [
        {
          frequencyHz: 783.99,
          harmonicHz: 1567.98,
          durationSec: 0.1,
          delaySec: 0,
          waveform: 'triangle',
          peakGain: 0.24,
        },
        {
          frequencyHz: 1046.5,
          harmonicHz: 2093,
          durationSec: 0.18,
          delaySec: 0.13,
          waveform: 'triangle',
          peakGain: 0.26,
        },
      ],
    },
  },
  'soft-chime': {
    Avoid: {
      label: 'Avoid low interval (discreet warning)',
      description: 'Lower, unmistakable minor interval warning at moderate gain.',
      steps: [
        {
          frequencyHz: 440,
          durationSec: 0.14,
          delaySec: 0,
          waveform: 'sine',
          peakGain: 0.18,
        },
        {
          frequencyHz: 311.13,
          durationSec: 0.22,
          delaySec: 0.17,
          waveform: 'triangle',
          peakGain: 0.18,
        },
      ],
    },
    Ask: {
      label: 'Ask chime (gentle rise)',
      description: 'Soft two-note ascending chime indicating verification needed.',
      steps: [
        {
          frequencyHz: 587.33,
          durationSec: 0.11,
          delaySec: 0,
          waveform: 'sine',
          peakGain: 0.15,
        },
        {
          frequencyHz: 783.99,
          durationSec: 0.16,
          delaySec: 0.14,
          waveform: 'sine',
          peakGain: 0.15,
        },
      ],
    },
  },
};

export function isAlertableVerdict(verdict: SafetyStatus): verdict is AlertableVerdict {
  return verdict === 'Avoid' || verdict === 'Ask';
}

export function pickMenuSummaryAlertVerdict(counts: {
  Avoid: number;
  Ask: number;
}): AlertableVerdict | null {
  if (counts.Avoid > 0) return 'Avoid';
  if (counts.Ask > 0) return 'Ask';
  return null;
}

export function getVerdictToneSpec(
  verdict: AlertableVerdict,
  preset: AlertTonePreset = 'high-clarity'
): VerdictToneSpec {
  const safePreset: AlertTonePreset =
    preset in TONE_TABLE ? preset : 'high-clarity';
  const entry = TONE_TABLE[safePreset][verdict];
  const maxEndSec = entry.steps.reduce(
    (max, step) => Math.max(max, step.delaySec + step.durationSec),
    0
  );

  return {
    verdict,
    preset: safePreset,
    label: entry.label,
    description: entry.description,
    steps: entry.steps,
    totalDurationMs: Math.round(maxEndSec * 1000),
  };
}

let sharedAudioCtx: AudioContext | null = null;
let activeStopNodes: Array<() => void> = [];

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

export function stopActiveVerdictAlerts(): void {
  for (const stopFn of activeStopNodes) {
    try {
      stopFn();
    } catch {
      // ignore already-stopped oscillators
    }
  }
  activeStopNodes = [];
}

export async function playVerdictAlertTone(
  verdict: SafetyStatus,
  options?: {
    preset?: AlertTonePreset;
    enabled?: boolean;
  }
): Promise<VerdictToneSpec | null> {
  if (options?.enabled === false || !isAlertableVerdict(verdict)) {
    return null;
  }

  const spec = getVerdictToneSpec(verdict, options?.preset ?? 'high-clarity');

  const ctx = getAudioContext();
  if (!ctx) {
    return spec;
  }

  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    stopActiveVerdictAlerts();

    const startTime = ctx.currentTime + 0.015;
    const stopCallbacks: Array<() => void> = [];

    for (const step of spec.steps) {
      const t0 = startTime + step.delaySec;
      const t1 = t0 + step.durationSec;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = step.waveform;
      osc.frequency.setValueAtTime(step.frequencyHz, t0);

      // Click-free fast attack + crisp release
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(step.peakGain, t0 + 0.015);
      gain.gain.setValueAtTime(step.peakGain, Math.max(t0 + 0.02, t1 - 0.035));
      gain.gain.exponentialRampToValueAtTime(0.0001, t1);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t0);
      osc.stop(t1 + 0.01);

      stopCallbacks.push(() => {
        osc.stop();
        osc.disconnect();
        gain.disconnect();
      });

      if (step.harmonicHz) {
        const subOsc = ctx.createOscillator();
        const subGain = ctx.createGain();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime(step.harmonicHz, t0);

        const harmonicGain = step.peakGain * 0.45;
        subGain.gain.setValueAtTime(0.0001, t0);
        subGain.gain.exponentialRampToValueAtTime(harmonicGain, t0 + 0.015);
        subGain.gain.exponentialRampToValueAtTime(0.0001, t1);

        subOsc.connect(subGain);
        subGain.connect(ctx.destination);

        subOsc.start(t0);
        subOsc.stop(t1 + 0.01);

        stopCallbacks.push(() => {
          subOsc.stop();
          subOsc.disconnect();
          subGain.disconnect();
        });
      }
    }

    activeStopNodes = stopCallbacks;
  } catch {
    // Gracefully fall back without breaking UI if browser blocks autoplay before user gesture
  }

  return spec;
}
