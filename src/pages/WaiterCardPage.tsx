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
        // Keep local template fallback when offline or API key absent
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
    anaphylactic: 'Anaphylactic / severe',
    high: 'High severity',
    moderate: 'Moderate',
    intolerance: 'Intolerance',
  } as const;

  const isUrdu = cardData.languageCode === 'ur';

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-5xl px-4 sm:px-6 py-7 md:py-10 space-y-6 focus:outline-none"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1
            className="font-display text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]"
            style={{ textWrap: 'balance' }}
          >
            Table-ready waiter card
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">
            Show this screen directly to your server or chef before ordering.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={loadDemoProfile}
            className="btn-press inline-flex min-h-[40px] items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Load demo details
          </button>
          <Link
            to="/profile"
            className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] pl-3.5 pr-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <span>Edit passport</span>
          </Link>
        </div>
      </div>

      {/* Unified Language Segmented Bar + Table Utilities */}
      <div className="space-y-3">
        <div
          role="tablist"
          aria-label="Waiter card language"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[var(--bg-raised)] p-1"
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
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-[0_1px_2px_rgba(14,20,32,0.12)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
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
            className={`btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border pl-3.5 pr-4 py-2 text-xs font-semibold cursor-pointer ${
              largeText
                ? 'border-[var(--ink-btn)] bg-[var(--ink-btn)] text-[var(--ink-btn-fg)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
            }`}
          >
            {largeText ? (
              <Minimize2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Larger text (XL)</span>
          </button>

          {speechSupported && (
            <button
              type="button"
              onClick={handleReadAloud}
              className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] pl-3.5 pr-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>{speaking ? 'Speaking…' : 'Read aloud'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] pl-3.5 pr-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[#146538] dark:text-[#7CD9A3]" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{copied ? 'Copied' : 'Copy text'}</span>
          </button>
        </div>
      </div>

      {/* Tactile Table-Ready Waiter Card (high contrast, clean hairline separation, true Nastaliq line-height) */}
      <article
        aria-label="Translated allergy waiter card"
        className="surface-floating rounded-2xl border-2 border-[var(--text-primary)] p-6 sm:p-8 md:p-10 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            {cardData.languageName} ({cardData.nativeName}) ·{' '}
            {profile.dinerName.trim() ? `Guest: ${profile.dinerName.trim()} · ` : ''}
            {severityLabelMap[profile.severity]}
            {profile.carriesEpiPen ? ' · Carries EpiPen' : ''}
            {profile.strictCrossContact ? ' · Strict cross-contact' : ''}
          </div>
          {isTranslating && (
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Updating translation…
            </span>
          )}
        </div>

        {/* Native Language Message — no Tailwind leading-* class on .font-urdu so 2.35 line-height holds */}
        <p
          dir={isUrdu ? 'rtl' : 'ltr'}
          className={`${
            isUrdu ? 'font-urdu text-right' : 'font-thai leading-relaxed'
          } font-semibold text-[var(--text-primary)] ${
            largeText
              ? 'text-2xl sm:text-3xl md:text-4xl'
              : 'text-xl sm:text-2xl'
          }`}
        >
          {cardData.nativeMessage}
        </p>

        {/* English Meaning separated cleanly by hairline divider (no nested card) */}
        <div className="border-t border-[var(--border-hairline)] pt-5 space-y-1.5">
          <p className="text-xs font-semibold text-[var(--text-muted)]">
            English meaning
          </p>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            {cardData.englishMessage}
          </p>
        </div>

        {cardData.isMachineTranslated && (
          <p className="text-xs font-medium text-[#87490A] dark:text-[#ECC068]">
            {MACHINE_TRANSLATION_NOTICE}
          </p>
        )}
      </article>

      <SafetyDisclaimerBanner />
    </main>
  );
}
