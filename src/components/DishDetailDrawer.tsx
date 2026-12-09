import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  Send,
  Volume2,
  X,
} from 'lucide-react';
import { useAllergy } from '../context/AllergyContext';
import type { ChatMessage, DishEvaluation } from '../types/allergy';
import { sanitizeSafetyCopy } from '../utils/safetyEngine';
import { isAlertableVerdict } from '../utils/verdictAlerts';
import { SafetyDisclaimerBanner, VerdictBadge } from './SafetyUI';

const LANGUAGE_TO_LOCALE: Record<string, string> = {
  thai: 'th-TH',
  urdu: 'ur-PK',
  japanese: 'ja-JP',
  spanish: 'es-ES',
  french: 'fr-FR',
  italian: 'it-IT',
  korean: 'ko-KR',
  mandarin: 'zh-CN',
  chinese: 'zh-CN',
};

export function DishDetailDrawer({
  evaluation,
  detectedLanguage,
  onClose,
}: {
  evaluation: DishEvaluation | null;
  detectedLanguage: string;
  onClose: () => void;
}) {
  const { profile, triggerVerdictAlert } = useAllergy();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [advisorNotice, setAdvisorNotice] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMessages([]);
    setInput('');
    setAdvisorNotice(null);
    setSpeaking(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [evaluation?.dish.id]);

  useEffect(() => {
    if (!evaluation) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [evaluation, onClose]);

  if (!evaluation) return null;

  const { dish, verdict, reason, matchedIngredients } = evaluation;
  const confidencePct = Math.round(dish.confidence * 100);
  const isUrdu = detectedLanguage.toLowerCase() === 'urdu';
  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const handleSpeak = (text: string) => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const locale =
      LANGUAGE_TO_LOCALE[detectedLanguage.toLowerCase()] ?? 'th-TH';
    utterance.lang = locale;
    utterance.rate = 0.92;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const allergenShort = profile.allergyText.trim() || 'my allergen';
  const quickPrompts = [
    'What hidden ingredients are usually in this?',
    `How can I ask for this without ${allergenShort}?`,
    'Explain how this dish is cooked',
  ];

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);
    setAdvisorNotice(null);

    try {
      const response = await fetch('/api/ask-dish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dish,
          verdict,
          detectedLanguage,
          profile: {
            dinerName: profile.dinerName,
            allergyText: profile.allergyText || 'food allergies',
            severity: profile.severity,
            carriesEpiPen: profile.carriesEpiPen,
            strictCrossContact: profile.strictCrossContact,
          },
          question: trimmed,
          history: messages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setAdvisorNotice(
          data.message ||
            'AI dish advisor could not respond right now. Use the native kitchen question above.'
        );
        return;
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: sanitizeSafetyCopy(
          data.answer || 'Ask the server to confirm all sauces and cooking oils.'
        ),
        kitchenPhraseNative: data.kitchenPhraseNative || undefined,
        kitchenPhraseEnglish: data.kitchenPhraseEnglish
          ? sanitizeSafetyCopy(data.kitchenPhraseEnglish)
          : undefined,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setAdvisorNotice(
        'Offline or unable to reach the dish advisor. Show the native kitchen question above to your server.'
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-dish-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#0C0F15]/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="animate-drawer-in relative flex h-full w-full max-w-xl flex-col bg-[var(--bg-page)] border-l border-[var(--border-hairline)] shadow-[-12px_0_28px_rgba(14,20,32,0.14)]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] bg-[var(--bg-card)] px-5 py-4">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <VerdictBadge verdict={verdict} size="md" />
              {isAlertableVerdict(verdict) && (
                <button
                  type="button"
                  onClick={() => void triggerVerdictAlert(verdict, { force: true })}
                  aria-label={`Replay ${verdict} alert tone`}
                  className={`btn-press inline-flex min-h-[30px] items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold cursor-pointer ${
                    verdict === 'Avoid'
                      ? 'border-[#F8C1C3] bg-[#FDE9E9] text-[#961F24] dark:border-[#632428] dark:bg-[#381417] dark:text-[#EB9496]'
                      : 'border-[#F7DA9C] bg-[#FEF3DB] text-[#87490A] dark:border-[#5D3F14] dark:bg-[#32220C] dark:text-[#ECC068]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Replay {verdict} tone</span>
                </button>
              )}
              {dish.price && (
                <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                  {dish.price}
                </span>
              )}
            </div>
            <h2
              id="drawer-dish-title"
              className="font-display text-xl font-semibold tracking-tight text-[var(--text-primary)] pt-0.5"
            >
              {dish.english_name}
            </h2>
            <p
              dir={isUrdu ? 'rtl' : undefined}
              className={`${
                isUrdu ? 'font-urdu text-lg text-right' : 'font-thai text-base'
              } text-[var(--text-secondary)]`}
            >
              {dish.original_name}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={`Close ${dish.english_name} details`}
            className="btn-press inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          {/* Reason + Confidence / Readability */}
          <div className="surface-card rounded-xl p-4 space-y-3">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {reason}
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span>OCR confidence</span>
                <span className="font-mono tabular-nums font-medium text-[var(--text-primary)]">
                  {confidencePct}% · {dish.readable ? 'Readable text' : 'Partly unreadable'}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-raised)]">
                <div
                  className={`h-full rounded-full ${
                    confidencePct >= 75
                      ? 'bg-[var(--accent)]'
                      : 'bg-[#87490A] dark:bg-[#ECC068]'
                  }`}
                  style={{ width: `${Math.max(8, Math.min(100, confidencePct))}%` }}
                />
              </div>
            </div>
          </div>

          {/* Two Strictly Separated Evidence Sections inside one clean container */}
          <div className="surface-card rounded-xl divide-y divide-[var(--border-hairline)]">
            <section aria-label="Seen on the menu" className="p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-[var(--text-primary)] shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Seen on the menu
                </h3>
              </div>
              {dish.listed_ingredients.length > 0 ? (
                <ul className="flex flex-wrap gap-1.5">
                  {dish.listed_ingredients.map((item, idx) => {
                    const isMatched = matchedIngredients.includes(item);
                    return (
                      <li
                        key={`${item}-${idx}`}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium border ${
                          isMatched
                            ? 'bg-[#FDE9E9] text-[#961F24] border-[#F8C1C3] dark:bg-[#381417] dark:text-[#EB9496] dark:border-[#632428]'
                            : 'bg-[var(--bg-inset)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
                        }`}
                      >
                        {item}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">
                  No specific ingredients were printed on the menu line.
                </p>
              )}
            </section>

            <section
              aria-label="Possible, not shown on the menu"
              className="p-4 space-y-2.5"
            >
              <div className="flex items-center gap-2">
                <AlertCircle
                  className="w-4 h-4 text-[#87490A] dark:text-[#ECC068] shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Possible, not shown on the menu
                </h3>
              </div>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                {dish.unlisted_components.length > 0 ? (
                  dish.unlisted_components.map((item, idx) => (
                    <li key={`${item}-${idx}`} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="text-[#87490A] dark:text-[#ECC068]"
                      >
                        ·
                      </span>
                      <span>{item}</span>
                    </li>
                  ))
                ) : (
                  <li>
                    No hidden sauce or paste listed, though shared wok/fryer/utensil cross-contact is still possible.
                  </li>
                )}
                {profile.strictCrossContact && (
                  <li className="flex items-start gap-2 pt-1 text-[var(--text-muted)]">
                    <span aria-hidden="true">·</span>
                    <span>
                      Shared wok, frying oil, mortar, or cutting board cross-contact must be checked.
                    </span>
                  </li>
                )}
              </ul>
            </section>
          </div>

          {/* One Specific Kitchen Question */}
          <section
            aria-label="Kitchen confirmation question"
            className="surface-card rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Show this question to your server
              </h3>
              {speechSupported && (
                <button
                  type="button"
                  onClick={() => handleSpeak(dish.kitchen_question_native)}
                  className="btn-press inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] pl-3 pr-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{speaking ? 'Speaking…' : 'Read aloud'}</span>
                </button>
              )}
            </div>
            <p
              dir={isUrdu ? 'rtl' : undefined}
              className={`${
                isUrdu
                  ? 'font-urdu text-xl text-right'
                  : 'font-thai text-lg leading-relaxed'
              } font-medium text-[var(--text-primary)]`}
            >
              {dish.kitchen_question_native}
            </p>
            <p className="text-xs text-[var(--text-secondary)] border-t border-[var(--border-hairline)] pt-2.5">
              English meaning: {dish.kitchen_question_english}
            </p>
          </section>

          {/* AI Dish Advisor */}
          <section
            aria-label="AI dish advisor"
            className="surface-card rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center gap-2">
              <MessageSquare
                className="w-4 h-4 text-[var(--accent)] shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                AI dish advisor
              </h3>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Ask how this dish is prepared or get a custom phrase for the kitchen. Never overrides the deterministic {verdict} verdict.
            </p>

            {/* Quick Prompt Buttons */}
            <div className="flex flex-wrap gap-1.5">
              {quickPrompts.map((promptText) => (
                <button
                  key={promptText}
                  type="button"
                  disabled={isSending}
                  onClick={() => sendQuestion(promptText)}
                  className="btn-press min-h-[38px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-3 py-1.5 text-left text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] disabled:opacity-50 cursor-pointer"
                >
                  {promptText}
                </button>
              ))}
            </div>

            {/* Conversation Thread */}
            {messages.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-[var(--border-hairline)]">
                {messages.map((msg) => {
                  const phraseIsUrdu =
                    isUrdu ||
                    Boolean(
                      msg.kitchenPhraseNative &&
                        /[\u0600-\u06FF]/.test(msg.kitchenPhraseNative)
                    );
                  return (
                    <div
                      key={msg.id}
                      className={`rounded-xl p-3 text-sm ${
                        msg.role === 'user'
                          ? 'ml-6 bg-[var(--ink-btn)] text-[var(--ink-btn-fg)]'
                          : 'mr-4 border border-[var(--border-hairline)] bg-[var(--bg-inset)] text-[var(--text-primary)]'
                      }`}
                    >
                      <p className="leading-relaxed">{msg.content}</p>
                      {msg.kitchenPhraseNative && (
                        <div className="mt-2.5 border-t border-[var(--border-hairline)] pt-2">
                          <p
                            dir={phraseIsUrdu ? 'rtl' : undefined}
                            className={`${
                              phraseIsUrdu
                                ? 'font-urdu text-base text-right'
                                : 'font-thai text-sm'
                            } font-semibold`}
                          >
                            {msg.kitchenPhraseNative}
                          </p>
                          {msg.kitchenPhraseEnglish && (
                            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                              {msg.kitchenPhraseEnglish}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {advisorNotice && (
              <p
                role="status"
                className="rounded-lg border border-[#F7DA9C] bg-[#FEF3DB]/60 dark:border-[#5D3F14] dark:bg-[#32220C]/70 px-3 py-2 text-xs text-[#87490A] dark:text-[#ECC068]"
              >
                {advisorNotice}
              </p>
            )}

            <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-1">
              <label htmlFor="dish-advisor-input" className="sr-only">
                Ask the AI dish advisor about {dish.english_name}
              </label>
              <input
                id="dish-advisor-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask about ${dish.english_name}...`}
                className="min-h-[42px] flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                aria-label="Send question to AI dish advisor"
                className="btn-press inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-40 cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </section>

          <SafetyDisclaimerBanner />
        </div>
      </aside>
    </div>
  );
}
