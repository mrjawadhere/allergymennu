import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Mic,
  MicOff,
  ShieldCheck,
} from 'lucide-react';
import { QUICK_PICK_ALLERGENS } from '../data/allergenDictionary';
import { DEMO_PROFILE_DETAILS } from '../data/sampleUrduMenu';
import { useAllergy } from '../context/AllergyContext';
import type { SeverityLevel } from '../types/allergy';
import { parseAllergyInput } from '../utils/safetyEngine';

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
  const { profile, saveProfile } = useAllergy();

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
    <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 md:py-12">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#09090B] dark:text-white">
            Personal Allergy Passport
          </h1>
          <p className="text-sm md:text-base text-[#52525B] dark:text-[#A1A1AA]">
            Saved locally on your device. Every menu scan and Waiter Card reads
            directly from this profile.
          </p>
        </div>

        <button
          type="button"
          onClick={handleFillDemoDetails}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#E4E4E7] bg-white px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#141418] dark:text-white dark:hover:bg-[#1F1F24] whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          Load Demo Details
        </button>
      </div>

      <form
        onSubmit={handleSave}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left Form Column */}
        <div className="lg:col-span-7 space-y-6 rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:p-6 dark:border-[#27272A] dark:bg-[#141418]">
          {/* Diner Name */}
          <div className="space-y-2">
            <label
              htmlFor="diner-name"
              className="block text-sm font-semibold text-[#09090B] dark:text-white"
            >
              Diner name (optional)
            </label>
            <input
              id="diner-name"
              type="text"
              value={dinerName}
              onChange={(e) => setDinerName(e.target.value)}
              placeholder="e.g., Maya Chen"
              className="min-h-[48px] w-full rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] px-4 text-sm text-[#09090B] placeholder:text-[#71717A] dark:border-[#27272A] dark:bg-[#0B0B0D] dark:text-white"
            />
          </div>

          {/* Primary Allergy Input + Voice + Quick Picks */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="allergy-input"
                className="block text-sm font-semibold text-[#09090B] dark:text-white"
              >
                Allergies & avoided derivatives
              </label>
              {speechSupported && (
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    listening
                      ? 'border-[#991B1B] bg-[#FEE2E2] text-[#991B1B]'
                      : 'border-[#E4E4E7] bg-[#F7F7F8] text-[#09090B] hover:bg-[#E4E4E7]/60 dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-white'
                  }`}
                >
                  {listening ? (
                    <>
                      <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Stop Voice</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Voice Input</span>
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
              className="w-full rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] px-4 py-3 text-base text-[#09090B] placeholder:text-[#71717A] dark:border-[#27272A] dark:bg-[#0B0B0D] dark:text-white"
            />

            {micError && (
              <p
                role="status"
                className="text-xs text-[#92400E] dark:text-[#FCD34D]"
              >
                {micError}
              </p>
            )}

            {validationError && (
              <p
                role="alert"
                className="text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]"
              >
                {validationError}
              </p>
            )}

            {/* Quick-pick Allergen Chips */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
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
                      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#09090B] bg-[#09090B] text-white dark:border-white dark:bg-white dark:text-[#09090B]'
                          : 'border-[#E4E4E7] bg-[#F7F7F8] text-[#09090B] hover:bg-[#E4E4E7]/70 dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-white dark:hover:bg-[#27272A]'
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
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-[#E4E4E7] px-3 py-2 text-xs font-medium text-[#52525B] hover:text-[#09090B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:text-white"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Live Synonym Recognition Status */}
            <div
              aria-live="polite"
              className="rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] p-4 dark:border-[#27272A] dark:bg-[#0B0B0D] space-y-2"
            >
              {parsedAllergy.isRecognized ? (
                <>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#166534] dark:text-[#86EFAC]">
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      Recognized Allergen{' '}
                      {parsedAllergy.recognizedFamilies.length > 1
                        ? 'Families'
                        : 'Family'}
                      :{' '}
                      {parsedAllergy.recognizedFamilies
                        .map((f) => f.label)
                        .join(', ')}
                    </span>
                  </div>
                  <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] font-mono leading-relaxed">
                    Auto-flagged synonyms:{' '}
                    {parsedAllergy.matchedSynonyms.slice(0, 12).join(', ')}
                    {parsedAllergy.matchedSynonyms.length > 12 ? '…' : ''}
                  </p>
                </>
              ) : (
                <div className="flex items-start gap-2 text-xs text-[#92400E] dark:text-[#FCD34D]">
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
                    <p className="text-[#52525B] dark:text-[#A1A1AA]">
                      Because safety rules never guess on unknown terms, every
                      dish will automatically default to Ask until confirmed with
                      the kitchen.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Severity Segmented Control */}
          <div className="space-y-2.5">
            <span className="block text-sm font-semibold text-[#09090B] dark:text-white">
              Reaction severity
            </span>
            <div
              role="radiogroup"
              aria-label="Reaction severity"
              className="grid grid-cols-2 sm:grid-cols-4 gap-2"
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
                    className={`min-h-[48px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      selected
                        ? 'border-[#09090B] bg-[#09090B] text-white dark:border-white dark:bg-white dark:text-[#09090B]'
                        : 'border-[#E4E4E7] bg-[#F7F7F8] text-[#3F3F46] hover:border-[#09090B]/40 dark:border-[#27272A] dark:bg-[#0B0B0D] dark:text-[#D4D4D8]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
              {selectedSeverityObj.hint}
            </p>
          </div>

          {/* Safety Toggles */}
          <div className="space-y-3 pt-1">
            <label className="flex min-h-[48px] items-center justify-between gap-4 rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] px-4 py-3 cursor-pointer dark:border-[#27272A] dark:bg-[#0B0B0D]">
              <div>
                <span className="block text-sm font-semibold text-[#09090B] dark:text-white">
                  I carry an epinephrine auto-injector (EpiPen)
                </span>
                <span className="block text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  Included on your translated Waiter Card for emergency clarity.
                </span>
              </div>
              <input
                type="checkbox"
                checked={carriesEpiPen}
                onChange={(e) => setCarriesEpiPen(e.target.checked)}
                className="h-5 w-5 accent-[#09090B] dark:accent-white"
              />
            </label>

            <label className="flex min-h-[48px] items-center justify-between gap-4 rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] px-4 py-3 cursor-pointer dark:border-[#27272A] dark:bg-[#0B0B0D]">
              <div>
                <span className="block text-sm font-semibold text-[#09090B] dark:text-white">
                  Strict cross-contact sensitivity (shared oil / wok / utensils)
                </span>
                <span className="block text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  Flags shared cooking surfaces in dish guidance and waiter translations.
                </span>
              </div>
              <input
                type="checkbox"
                checked={strictCrossContact}
                onChange={(e) => setStrictCrossContact(e.target.checked)}
                className="h-5 w-5 accent-[#09090B] dark:accent-white"
              />
            </label>
          </div>
        </div>

        {/* Right Live Passport Preview + Save CTA */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
          <div
            aria-label="Live Allergy Passport preview"
            className="rounded-2xl border border-[#E4E4E7] bg-white p-6 dark:border-[#27272A] dark:bg-[#141418] space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-4 dark:border-[#27272A]">
              <div>
                <p className="text-xs font-mono text-[#71717A] dark:text-[#A1A1AA]">
                  ALLERGY PASSPORT
                </p>
                <h2 className="text-lg font-bold text-[#09090B] dark:text-white">
                  {dinerName.trim() || 'Traveler Profile'}
                </h2>
              </div>
              <ShieldCheck
                className="w-6 h-6 text-[#09090B] dark:text-white"
                aria-hidden="true"
              />
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
                  Avoided Allergens
                </p>
                <p className="mt-0.5 font-semibold text-[#09090B] dark:text-white">
                  {allergyText.trim() || 'Not specified yet'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-[#F7F7F8] p-3 dark:bg-[#0B0B0D]">
                  <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                    Severity
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#09090B] dark:text-white">
                    {selectedSeverityObj.label}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F7F7F8] p-3 dark:bg-[#0B0B0D]">
                  <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                    Cross-Contact
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#09090B] dark:text-white">
                    {strictCrossContact ? 'Strict avoidance' : 'Standard'}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#52525B] dark:text-[#A1A1AA] pt-1">
                <span>EpiPen carried</span>
                <span className="font-mono font-semibold text-[#09090B] dark:text-white">
                  {carriesEpiPen ? 'Yes' : 'No'}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#09090B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#27272A] transition-colors dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7] cursor-pointer"
            >
              <span>Save Profile & Scan Menu</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </form>
    </main>
  );
}
