import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Mic,
  MicOff,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import { QUICK_PICK_ALLERGENS } from '../data/allergenDictionary';
import { DEMO_PROFILE_DETAILS } from '../data/sampleUrduMenu';
import { useAllergy } from '../context/AllergyContext';
import type { SeverityLevel } from '../types/allergy';
import { parseAllergyInput } from '../utils/safetyEngine';
import {
  ALERT_PRESET_META,
  getVerdictToneSpec,
  type AlertTonePreset,
} from '../utils/verdictAlerts';

const SEVERITY_OPTIONS: {
  value: SeverityLevel;
  label: string;
  hint: string;
}[] = [
  {
    value: 'anaphylactic',
    label: 'Anaphylactic',
    hint: 'Severe reaction: even trace amounts or shared oil can trigger a medical emergency.',
  },
  {
    value: 'high',
    label: 'High',
    hint: 'Strong allergic reaction; avoid all direct ingredients and cross-contact.',
  },
  {
    value: 'moderate',
    label: 'Moderate',
    hint: 'Clear allergic reaction; avoid listed and hidden sources.',
  },
  {
    value: 'intolerance',
    label: 'Intolerance',
    hint: 'Digestive or non-anaphylactic sensitivity.',
  },
];

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

export function ProfilePage() {
  const navigate = useNavigate();
  const {
    profile,
    saveProfile,
    alertEnabled,
    setAlertEnabled,
    alertPreset,
    setAlertPreset,
    triggerVerdictAlert,
  } = useAllergy();

  const [dinerName, setDinerName] = useState(profile.dinerName);
  const [allergyText, setAllergyText] = useState(profile.allergyText);
  const [severity, setSeverity] = useState<SeverityLevel>(profile.severity);
  const [carriesEpiPen, setCarriesEpiPen] = useState(profile.carriesEpiPen);
  const [strictCrossContact, setStrictCrossContact] = useState(
    profile.strictCrossContact
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [tonePreviewStatus, setTonePreviewStatus] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(
      (window as SpeechWindow).SpeechRecognition ||
        (window as SpeechWindow).webkitSpeechRecognition
    );

  const parsedAllergy = useMemo(
    () => parseAllergyInput(allergyText),
    [allergyText]
  );

  const handleQuickPick = (chipValue: string) => {
    setValidationError(null);
    if (!allergyText.trim()) {
      setAllergyText(chipValue);
      return;
    }
    const lower = allergyText.toLowerCase();
    const firstWord = chipValue.split(',')[0].split(' ')[0].toLowerCase();
    if (lower.includes(firstWord)) {
      return;
    }
    setAllergyText(`${allergyText.trim()}, ${chipValue}`);
  };

  const handleToggleVoice = () => {
    setMicError(null);
    if (!speechSupported) return;

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    try {
      const w = window as SpeechWindow;
      const SpeechCtor = w.SpeechRecognition || w.webkitSpeechRecognition;
      if (!SpeechCtor) return;
      const recognition = new SpeechCtor();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setAllergyText((prev) =>
            prev.trim() ? `${prev.trim()}, ${transcript}` : transcript
          );
          setValidationError(null);
        }
      };

      recognition.onerror = () => {
        setListening(false);
        setMicError(
          'Microphone permission was denied or unavailable. Please type your allergies below.'
        );
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setMicError('Voice input is unavailable in this browser. Typing always works.');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allergyText.trim()) {
      setValidationError(
        'Please enter at least one food allergen or pick a chip above before continuing.'
      );
      return;
    }
    saveProfile({
      dinerName: dinerName.trim(),
      allergyText: allergyText.trim(),
      severity,
      carriesEpiPen,
      strictCrossContact,
    });
    navigate('/scan');
  };

  const selectedSeverityObj =
    SEVERITY_OPTIONS.find((s) => s.value === severity) ?? SEVERITY_OPTIONS[0];

  const handleFillDemoDetails = () => {
    setDinerName(DEMO_PROFILE_DETAILS.dinerName);
    setAllergyText(DEMO_PROFILE_DETAILS.allergyText);
    setSeverity(DEMO_PROFILE_DETAILS.severity);
    setCarriesEpiPen(DEMO_PROFILE_DETAILS.carriesEpiPen);
    setStrictCrossContact(DEMO_PROFILE_DETAILS.strictCrossContact);
    setValidationError(null);
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-6xl px-4 sm:px-6 py-7 md:py-10 focus:outline-none"
    >
      <div className="mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <h1
            className="font-display text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]"
            style={{ textWrap: 'balance' }}
          >
            Personal allergy passport
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">
            Saved locally on your device. Every menu scan and waiter card reads
            directly from this profile.
          </p>
        </div>

        <button
          type="button"
          onClick={handleFillDemoDetails}
          className="btn-press inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          Load demo details
        </button>
      </div>

      <form
        onSubmit={handleSave}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left Form Column */}
        <div className="lg:col-span-7 surface-card rounded-2xl p-6 sm:p-7 space-y-7">
          {/* Diner Name */}
          <div className="space-y-2">
            <label
              htmlFor="diner-name"
              className="block text-sm font-semibold text-[var(--text-primary)]"
            >
              Diner name (optional)
            </label>
            <input
              id="diner-name"
              type="text"
              autoComplete="name"
              value={dinerName}
              onChange={(e) => setDinerName(e.target.value)}
              placeholder="e.g., Jawad Ahmed"
              className="min-h-[44px] w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]"
            />
          </div>

          {/* Primary Allergy Input + Voice + Quick Picks */}
          <div className="space-y-3 border-t border-[var(--border-hairline)] pt-6">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="allergy-input"
                className="block text-sm font-semibold text-[var(--text-primary)]"
              >
                Allergies and avoided derivatives
              </label>
              {speechSupported && (
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  className={`btn-press inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    listening
                      ? 'border-[#F8C1C3] bg-[#FDE9E9] text-[#961F24] dark:border-[#632428] dark:bg-[#381417] dark:text-[#EB9496]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-inset)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {listening ? (
                    <>
                      <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Stop voice</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Voice input</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <textarea
              id="allergy-input"
              rows={2}
              value={allergyText}
              onChange={(e) => {
                setAllergyText(e.target.value);
                setValidationError(null);
              }}
              placeholder="e.g., peanuts, including peanut oil"
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-4 py-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]"
            />

            {micError && (
              <p role="status" className="text-xs text-[#87490A] dark:text-[#ECC068]">
                {micError}
              </p>
            )}

            {validationError && (
              <p
                role="alert"
                className="text-xs font-medium text-[#961F24] dark:text-[#EB9496]"
              >
                {validationError}
              </p>
            )}

            {/* Quick-pick Allergen Buttons */}
            <div className="space-y-2 pt-1">
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                Quick-add common allergens
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_PICK_ALLERGENS.map((chip) => {
                  const active = allergyText
                    .toLowerCase()
                    .includes(chip.label.toLowerCase().split(' ')[0]);
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => handleQuickPick(chip.value)}
                      className={`btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                        active
                          ? 'border-[var(--ink-btn)] bg-[var(--ink-btn)] text-[var(--ink-btn-fg)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-inset)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      <span>{chip.label}</span>
                    </button>
                  );
                })}
                {allergyText && (
                  <button
                    type="button"
                    onClick={() => setAllergyText('')}
                    className="btn-press inline-flex min-h-[40px] items-center rounded-lg border border-[var(--border-hairline)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Clear allergies
                  </button>
                )}
              </div>
            </div>

            {/* Live Synonym Recognition Status */}
            <div
              aria-live="polite"
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-4 space-y-1.5"
            >
              {parsedAllergy.isRecognized ? (
                <>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#146538] dark:text-[#7CD9A3]">
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      Recognized allergen{' '}
                      {parsedAllergy.recognizedFamilies.length > 1
                        ? 'families'
                        : 'family'}
                      :{' '}
                      {parsedAllergy.recognizedFamilies
                        .map((f) => f.label)
                        .join(', ')}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Auto-flagged terms:{' '}
                    {parsedAllergy.matchedSynonyms.slice(0, 12).join(', ')}
                    {parsedAllergy.matchedSynonyms.length > 12 ? '…' : ''}
                  </p>
                </>
              ) : (
                <div className="flex items-start gap-2 text-xs text-[#87490A] dark:text-[#ECC068]">
                  <AlertTriangle
                    className="w-4 h-4 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="font-semibold">
                      {allergyText.trim()
                        ? `Unrecognized term detected (${
                            parsedAllergy.unrecognizedTerms.join(', ') ||
                            allergyText.trim()
                          })`
                        : 'Enter an allergen to activate synonym matching'}
                    </p>
                    <p className="text-[var(--text-secondary)]">
                      Safety rules never guess on unknown terms, so every dish
                      defaults to Ask until confirmed with the kitchen.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Severity Segmented Control */}
          <div className="space-y-2.5 border-t border-[var(--border-hairline)] pt-6">
            <span className="block text-sm font-semibold text-[var(--text-primary)]">
              Reaction severity
            </span>
            <div
              role="radiogroup"
              aria-label="Reaction severity"
              className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-xl bg-[var(--bg-raised)] p-1"
            >
              {SEVERITY_OPTIONS.map((opt) => {
                const selected = severity === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setSeverity(opt.value)}
                    className={`min-h-[42px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(14,20,32,0.08)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {selectedSeverityObj.hint}
            </p>
          </div>

          {/* Safety Toggles */}
          <div className="space-y-3 border-t border-[var(--border-hairline)] pt-6">
            <label className="flex min-h-[48px] items-center justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-4 py-3 cursor-pointer">
              <div>
                <span className="block text-sm font-semibold text-[var(--text-primary)]">
                  I carry an epinephrine auto-injector (EpiPen)
                </span>
                <span className="block text-xs text-[var(--text-secondary)]">
                  Included on your translated waiter card for emergency clarity.
                </span>
              </div>
              <input
                type="checkbox"
                checked={carriesEpiPen}
                onChange={(e) => setCarriesEpiPen(e.target.checked)}
                className="h-5 w-5 accent-[var(--accent)] shrink-0"
              />
            </label>

            <label className="flex min-h-[48px] items-center justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-4 py-3 cursor-pointer">
              <div>
                <span className="block text-sm font-semibold text-[var(--text-primary)]">
                  Strict cross-contact sensitivity (shared oil, wok, or utensils)
                </span>
                <span className="block text-xs text-[var(--text-secondary)]">
                  Flags shared cooking surfaces in dish guidance and waiter translations.
                </span>
              </div>
              <input
                type="checkbox"
                checked={strictCrossContact}
                onChange={(e) => setStrictCrossContact(e.target.checked)}
                className="h-5 w-5 accent-[var(--accent)] shrink-0"
              />
            </label>
          </div>

          {/* Audible Verdict Alerts */}
          <div className="space-y-3.5 border-t border-[var(--border-hairline)] pt-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-0.5">
                <span className="block text-sm font-semibold text-[var(--text-primary)]">
                  Audible safety alerts
                </span>
                <p className="text-xs text-[var(--text-secondary)]">
                  Distinct acoustic tones for Avoid and Ask verdicts so warnings cut through noisy restaurants.
                </p>
              </div>
              <label className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={alertEnabled}
                  onChange={(e) => setAlertEnabled(e.target.checked)}
                  aria-label="Enable audible safety alerts for Avoid and Ask verdicts"
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                <span>{alertEnabled ? 'On' : 'Muted'}</span>
              </label>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-[var(--text-secondary)]">
                Alert tone profile
              </span>
              <div
                role="radiogroup"
                aria-label="Alert tone profile"
                className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 rounded-xl bg-[var(--bg-raised)] p-1"
              >
                {(
                  Object.keys(ALERT_PRESET_META) as AlertTonePreset[]
                ).map((presetKey) => {
                  const selected = alertPreset === presetKey;
                  return (
                    <button
                      key={presetKey}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setAlertPreset(presetKey);
                        setTonePreviewStatus(
                          `Selected ${ALERT_PRESET_META[presetKey].label} profile.`
                        );
                      }}
                      className={`min-h-[40px] rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(14,20,32,0.08)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {ALERT_PRESET_META[presetKey].label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {ALERT_PRESET_META[alertPreset].hint}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={async () => {
                  await triggerVerdictAlert('Avoid', { force: true });
                  const spec = getVerdictToneSpec('Avoid', alertPreset);
                  setTonePreviewStatus(`Played ${spec.label}`);
                }}
                className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#F8C1C3] bg-[#FDE9E9] px-3.5 py-2 text-xs font-semibold text-[#961F24] hover:brightness-97 dark:border-[#632428] dark:bg-[#381417] dark:text-[#EB9496] cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Test Avoid tone</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  await triggerVerdictAlert('Ask', { force: true });
                  const spec = getVerdictToneSpec('Ask', alertPreset);
                  setTonePreviewStatus(`Played ${spec.label}`);
                }}
                className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#F7DA9C] bg-[#FEF3DB] px-3.5 py-2 text-xs font-semibold text-[#87490A] hover:brightness-97 dark:border-[#5D3F14] dark:bg-[#32220C] dark:text-[#ECC068] cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Test Ask tone</span>
              </button>
            </div>

            {tonePreviewStatus && (
              <p
                role="status"
                aria-live="polite"
                className="text-xs font-mono text-[var(--text-muted)]"
              >
                {tonePreviewStatus}
              </p>
            )}
          </div>
        </div>

        {/* Right Live Passport Preview + Save CTA */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div
            aria-label="Live allergy passport preview"
            className="surface-floating rounded-2xl p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-start justify-between border-b border-[var(--border-hairline)] pb-4">
              <div className="space-y-0.5">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Allergy passport
                </p>
                <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  {dinerName.trim() || 'Traveler profile'}
                </h2>
              </div>
              <ShieldCheck
                className="w-5 h-5 text-[var(--accent)] shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>

            <dl className="divide-y divide-[var(--border-hairline)] text-sm">
              <div className="py-3 first:pt-0 space-y-1">
                <dt className="text-xs text-[var(--text-muted)]">
                  Avoided allergens
                </dt>
                <dd className="font-semibold text-[var(--text-primary)]">
                  {allergyText.trim() || 'Not specified yet'}
                </dd>
              </div>

              <div className="py-3 grid grid-cols-2 gap-4">
                <div className="space-y-0.5">
                  <dt className="text-xs text-[var(--text-muted)]">Severity</dt>
                  <dd className="text-sm font-semibold text-[var(--text-primary)]">
                    {selectedSeverityObj.label}
                  </dd>
                </div>
                <div className="space-y-0.5">
                  <dt className="text-xs text-[var(--text-muted)]">
                    Cross-contact
                  </dt>
                  <dd className="text-sm font-semibold text-[var(--text-primary)]">
                    {strictCrossContact ? 'Strict avoidance' : 'Standard'}
                  </dd>
                </div>
              </div>

              <div className="py-3 flex items-center justify-between text-xs">
                <dt className="text-[var(--text-secondary)]">EpiPen carried</dt>
                <dd className="font-semibold tabular-nums text-[var(--text-primary)]">
                  {carriesEpiPen ? 'Yes' : 'No'}
                </dd>
              </div>

              <div className="py-3 last:pb-0 flex items-center justify-between text-xs">
                <dt className="text-[var(--text-secondary)]">Audible alerts</dt>
                <dd className="font-semibold text-[var(--text-primary)]">
                  {alertEnabled
                    ? `On · ${ALERT_PRESET_META[alertPreset].label}`
                    : 'Muted'}
                </dd>
              </div>
            </dl>

            <button
              type="submit"
              className="btn-press w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              <span>Save profile and scan menu</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </form>
    </main>
  );
}
