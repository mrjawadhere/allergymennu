import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  Maximize2,
  Minimize2,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import { SafetyDisclaimerBanner } from '../components/SafetyUI';
import { useAllergy } from '../context/AllergyContext';
import {
  MACHINE_TRANSLATION_NOTICE,
  WAITER_CARD_LANGUAGES,
  buildSampleWaiterCard,
} from '../data/sampleThaiMenu';
import type { WaiterCardTranslation } from '../types/allergy';

function resolveDefaultLangCode(detectedLanguage?: string): string {
  if (!detectedLanguage) return 'th';
  const lower = detectedLanguage.toLowerCase();
  const matched = WAITER_CARD_LANGUAGES.find(
    (l) => lower.includes(l.name.toLowerCase()) || lower === l.code
  );
  return matched ? matched.code : 'th';
}

export function WaiterCardPage() {
  const { profile, safetyReport, loadDemoProfile } = useAllergy();

  const [selectedLangCode, setSelectedLangCode] = useState<string>(() =>
    resolveDefaultLangCode(safetyReport?.detectedLanguage)
  );
  const [largeText, setLargeText] = useState(false);
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);

  const [cardData, setCardData] = useState<WaiterCardTranslation>(() =>
    buildSampleWaiterCard(
      profile.allergyText,
      resolveDefaultLangCode(safetyReport?.detectedLanguage),
      profile.strictCrossContact,
      profile.carriesEpiPen,
      profile.dinerName
    )
  );

  useEffect(() => {
    const langMeta =
      WAITER_CARD_LANGUAGES.find((l) => l.code === selectedLangCode) ??
      WAITER_CARD_LANGUAGES[0];

    // If default Thai or Urdu + peanut profile, use verified sample card directly
    const isVerifiedPeanutSample =
      (selectedLangCode === 'th' || selectedLangCode === 'ur') &&
      profile.allergyText.toLowerCase().includes('peanut');

    if (isVerifiedPeanutSample) {
      setCardData(
        buildSampleWaiterCard(
          profile.allergyText,
          selectedLangCode,
          profile.strictCrossContact,
          profile.carriesEpiPen,
          profile.dinerName
        )
      );
      return;
    }

    let cancelled = false;
    const fallback = buildSampleWaiterCard(
      profile.allergyText,
      selectedLangCode,
      profile.strictCrossContact,
      profile.carriesEpiPen,
      profile.dinerName
    );
    setCardData(fallback);

    async function fetchLiveTranslation() {
      setIsTranslating(true);
      try {
        const res = await fetch('/api/waiter-card', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            allergyText: profile.allergyText || 'food allergies',
            severity: profile.severity,
            carriesEpiPen: profile.carriesEpiPen,
            strictCrossContact: profile.strictCrossContact,
            dinerName: profile.dinerName,
            targetLanguageName: langMeta.name,
            targetLanguageCode: langMeta.code,
          }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data.nativeMessage && data.englishMessage) {
          setCardData({
            languageCode: langMeta.code,
            languageName: langMeta.name,
            nativeName: langMeta.nativeName,
            speechLocale: langMeta.speechLocale,
            nativeMessage: data.nativeMessage,
            englishMessage: data.englishMessage,
            isMachineTranslated: true,
          });
        }
      } catch {
        // Keep clean local template fallback when offline or API key absent
      } finally {
        if (!cancelled) setIsTranslating(false);
      }
    }

    fetchLiveTranslation();
    return () => {
      cancelled = true;
    };
  }, [
    selectedLangCode,
    profile.allergyText,
    profile.severity,
    profile.carriesEpiPen,
    profile.strictCrossContact,
    profile.dinerName,
  ]);

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const handleReadAloud = () => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cardData.nativeMessage);
    utterance.lang = cardData.speechLocale;
    utterance.rate = 0.88;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${cardData.nativeMessage}\n\n(${cardData.englishMessage})`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked
    }
  };

  const severityLabelMap = {
    anaphylactic: 'Anaphylactic / Severe',
    high: 'High Severity',
    moderate: 'Moderate',
    intolerance: 'Intolerance',
  } as const;

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 py-8 md:py-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#09090B] dark:text-white">
            Table-Ready Waiter Card
          </h1>
          <p className="text-sm text-[#52525B] dark:text-[#A1A1AA]">
            Show this screen directly to your server or chef before ordering.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={loadDemoProfile}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#141418] dark:text-white cursor-pointer"
          >
            <span>Load Demo Details</span>
          </button>
          <Link
            to="/profile"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#141418] dark:text-white"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Edit Passport</span>
          </Link>
        </div>
      </div>

      {/* Language Switcher + Utility Controls */}
      <div className="space-y-3">
        <div
          role="tablist"
          aria-label="Waiter card language"
          className="flex flex-wrap items-center gap-1.5"
        >
          {WAITER_CARD_LANGUAGES.map((lang) => {
            const active = selectedLangCode === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedLangCode(lang.code)}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#09090B] bg-[#09090B] text-white dark:border-white dark:bg-white dark:text-[#09090B]'
                    : 'border-[#E4E4E7] bg-white text-[#3F3F46] hover:border-[#09090B]/40 dark:border-[#27272A] dark:bg-[#141418] dark:text-[#D4D4D8]'
                }`}
              >
                {lang.name} · {lang.nativeName}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLargeText((v) => !v)}
            aria-pressed={largeText}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              largeText
                ? 'border-[#09090B] bg-[#09090B] text-white dark:border-white dark:bg-white dark:text-[#09090B]'
                : 'border-[#E4E4E7] bg-white text-[#09090B] dark:border-[#27272A] dark:bg-[#141418] dark:text-white'
            }`}
          >
            {largeText ? (
              <Minimize2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Larger Text (XL)</span>
          </button>

          {speechSupported && (
            <button
              type="button"
              onClick={handleReadAloud}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-semibold text-[#09090B] hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#141418] dark:text-white cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>{speaking ? 'Speaking…' : 'Read Aloud'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-semibold text-[#09090B] hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#141418] dark:text-white cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[#166534] dark:text-[#86EFAC]" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>
        </div>
      </div>

      {/* High-Contrast Waiter Card */}
      <article
        aria-label="Translated allergy waiter card"
        className="rounded-3xl border-2 border-[#09090B] bg-white p-6 sm:p-8 md:p-10 shadow-sm dark:border-white dark:bg-[#141418] space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] pb-4 dark:border-[#27272A]">
          <div className="text-xs font-mono text-[#52525B] dark:text-[#A1A1AA]">
            {cardData.languageName} ({cardData.nativeName}) ·{' '}
            {profile.dinerName.trim() ? `Guest: ${profile.dinerName.trim()} · ` : ''}
            {severityLabelMap[profile.severity]}
            {profile.carriesEpiPen ? ' · Carries EpiPen' : ''}
            {profile.strictCrossContact ? ' · Strict Cross-Contact' : ''}
          </div>
          {isTranslating && (
            <span className="text-xs font-mono text-[#52525B] dark:text-[#A1A1AA]">
              Updating translation…
            </span>
          )}
        </div>

        {/* Native Language Message */}
        <p
          dir={cardData.languageCode === 'ur' ? 'rtl' : 'ltr'}
          className={`${
            cardData.languageCode === 'ur' ? 'font-urdu text-right' : 'font-thai'
          } font-semibold leading-relaxed text-[#09090B] dark:text-white ${
            largeText
              ? 'text-2xl sm:text-3xl md:text-4xl leading-loose'
              : cardData.languageCode === 'ur'
              ? 'text-xl sm:text-2xl leading-loose'
              : 'text-xl sm:text-2xl'
          }`}
        >
          {cardData.nativeMessage}
        </p>

        {/* English Meaning Clearly Separated */}
        <div className="rounded-2xl border border-[#E4E4E7] bg-[#F7F7F8] p-4 sm:p-5 dark:border-[#27272A] dark:bg-[#0B0B0D] space-y-1.5">
          <p className="text-xs font-mono font-semibold text-[#71717A] dark:text-[#A1A1AA]">
            ENGLISH MEANING
          </p>
          <p className="text-sm sm:text-base text-[#3F3F46] dark:text-[#D4D4D8] leading-relaxed">
            {cardData.englishMessage}
          </p>
        </div>

        {cardData.isMachineTranslated && (
          <p className="text-xs font-medium text-[#92400E] dark:text-[#FCD34D]">
            {MACHINE_TRANSLATION_NOTICE}
          </p>
        )}
      </article>

      <SafetyDisclaimerBanner />
    </main>
  );
}
