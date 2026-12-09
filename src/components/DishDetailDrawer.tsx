import React, { useEffect, useState } from 'react';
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
  const { profile } = useAllergy();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [advisorNotice, setAdvisorNotice] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);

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
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (evaluation) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [evaluation, onClose]);

  if (!evaluation) return null;

  const { dish, verdict, reason, matchedIngredients } = evaluation;
  const confidencePct = Math.round(dish.confidence * 100);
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
            'AI Dish Advisor could not respond right now. Use the native kitchen question above.'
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
        'Offline or unable to reach the Dish Advisor. Show the native kitchen question above to your server.'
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
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex h-full w-full max-w-xl flex-col bg-[#F7F7F8] shadow-2xl dark:bg-[#0B0B0D] border-l border-[#E4E4E7] dark:border-[#27272A]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] bg-white px-5 py-4 dark:border-[#27272A] dark:bg-[#141418]">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <VerdictBadge verdict={verdict} size="md" />
              {dish.price && (
                <span className="text-xs font-mono tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                  {dish.price}
                </span>
              )}
            </div>
            <h2
              id="drawer-dish-title"
              className="text-xl font-bold tracking-tight text-[#09090B] dark:text-white"
            >
              {dish.english_name}
            </h2>
            <p
              dir={detectedLanguage.toLowerCase() === 'urdu' ? 'rtl' : undefined}
              className={`${
                detectedLanguage.toLowerCase() === 'urdu'
                  ? 'font-urdu text-lg'
                  : 'font-thai text-base'
              } text-[#52525B] dark:text-[#A1A1AA]`}
            >
              {dish.original_name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${dish.english_name} details`}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E4E4E7] bg-white text-[#09090B] hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-white dark:hover:bg-[#27272A]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Reason + Confidence / Readability */}
          <div className="rounded-xl border border-[#E4E4E7] bg-white p-4 dark:border-[#27272A] dark:bg-[#141418] space-y-3">
            <p className="text-sm font-medium text-[#09090B] dark:text-white">
              {reason}
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#52525B] dark:text-[#A1A1AA]">
                <span>OCR Confidence</span>
                <span className="font-mono tabular-nums font-medium text-[#09090B] dark:text-white">
                  {confidencePct}% · {dish.readable ? 'Readable text' : 'Partly unreadable'}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E4E4E7] dark:bg-[#27272A]">
                <div
                  className={`h-full rounded-full transition-all ${
                    confidencePct >= 75
                      ? 'bg-[#09090B] dark:bg-white'
                      : 'bg-[#92400E] dark:bg-[#FCD34D]'
                  }`}
                  style={{ width: `${Math.max(8, Math.min(100, confidencePct))}%` }}
                />
              </div>
            </div>
          </div>

          {/* Two Strictly Separated Evidence Panels */}
          <div className="grid grid-cols-1 gap-4">
            <section
              aria-label="Seen on the menu"
              className="rounded-xl border border-[#E4E4E7] bg-white p-4 dark:border-[#27272A] dark:bg-[#141418]"
            >
              <div className="flex items-center gap-2 mb-2.5">
                <CheckCircle2
                  className="w-4 h-4 text-[#09090B] dark:text-white shrink-0"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-semibold text-[#09090B] dark:text-white">
                  Seen on the menu
                </h3>
              </div>
              {dish.listed_ingredients.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {dish.listed_ingredients.map((item, idx) => {
                    const isMatched = matchedIngredients.includes(item);
                    return (
                      <li
                        key={`${item}-${idx}`}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium border ${
                          isMatched
                            ? 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA] dark:bg-[#7F1D1D]/50 dark:text-[#FCA5A5] dark:border-[#991B1B]'
                            : 'bg-[#F7F7F8] text-[#3F3F46] border-[#E4E4E7] dark:bg-[#1F1F24] dark:text-[#D4D4D8] dark:border-[#27272A]'
                        }`}
                      >
                        {item}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                  No specific ingredients were printed on the menu line.
                </p>
              )}
            </section>

            <section
              aria-label="Possible, not shown on the menu"
              className="rounded-xl border border-[#E4E4E7] bg-white p-4 dark:border-[#27272A] dark:bg-[#141418]"
            >
              <div className="flex items-center gap-2 mb-2.5">
                <AlertCircle
                  className="w-4 h-4 text-[#92400E] dark:text-[#FCD34D] shrink-0"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-semibold text-[#09090B] dark:text-white">
                  Possible, not shown on the menu
                </h3>
              </div>
              <ul className="space-y-1.5 text-xs text-[#3F3F46] dark:text-[#D4D4D8]">
                {dish.unlisted_components.length > 0 ? (
                  dish.unlisted_components.map((item, idx) => (
                    <li key={`${item}-${idx}`} className="flex items-start gap-2">
                      <span aria-hidden="true" className="text-[#92400E] dark:text-[#FCD34D]">
                        ·
                      </span>
                      <span>{item}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-[#52525B] dark:text-[#A1A1AA]">
                    No hidden sauce or paste listed, though shared wok/fryer/utensil cross-contact is still possible.
                  </li>
                )}
                {profile.strictCrossContact && (
                  <li className="flex items-start gap-2 pt-1 text-[#52525B] dark:text-[#A1A1AA]">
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
            className="rounded-xl border border-[#E4E4E7] bg-white p-4 dark:border-[#27272A] dark:bg-[#141418] space-y-3"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-[#09090B] dark:text-white">
                Show this question to your server
              </h3>
              {speechSupported && (
                <button
                  type="button"
                  onClick={() => handleSpeak(dish.kitchen_question_native)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#F7F7F8] px-3 py-1.5 text-xs font-semibold text-[#09090B] hover:bg-[#E4E4E7]/60 dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-white"
                >
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{speaking ? 'Speaking…' : 'Read Aloud'}</span>
                </button>
              )}
            </div>
            <p
              dir={detectedLanguage.toLowerCase() === 'urdu' ? 'rtl' : undefined}
              className={`${
                detectedLanguage.toLowerCase() === 'urdu'
                  ? 'font-urdu text-xl leading-loose'
                  : 'font-thai text-lg leading-relaxed'
              } font-medium text-[#09090B] dark:text-white`}
            >
              {dish.kitchen_question_native}
            </p>
            <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] border-t border-[#E4E4E7] pt-2.5 dark:border-[#27272A]">
              English meaning: {dish.kitchen_question_english}
            </p>
          </section>

          {/* AI Dish Advisor */}
          <section
            aria-label="AI Dish Advisor"
            className="rounded-xl border border-[#E4E4E7] bg-white p-4 dark:border-[#27272A] dark:bg-[#141418] space-y-3"
          >
            <div className="flex items-center gap-2">
              <MessageSquare
                className="w-4 h-4 text-[#09090B] dark:text-white shrink-0"
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold text-[#09090B] dark:text-white">
                AI Dish Advisor
              </h3>
            </div>
            <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
              Ask how this dish is prepared or get a custom phrase for the kitchen. Never overrides the deterministic {verdict} verdict.
            </p>

            {/* Quick Prompt Buttons */}
            <div className="flex flex-wrap gap-2">
              {quickPrompts.map((promptText) => (
                <button
                  key={promptText}
                  type="button"
                  disabled={isSending}
                  onClick={() => sendQuestion(promptText)}
                  className="min-h-[40px] rounded-lg border border-[#E4E4E7] bg-[#F7F7F8] px-3 py-1.5 text-left text-xs font-medium text-[#09090B] hover:bg-[#E4E4E7]/70 disabled:opacity-50 dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-[#F4F4F5] dark:hover:bg-[#27272A]"
                >
                  {promptText}
                </button>
              ))}
            </div>

            {/* Conversation Thread */}
            {messages.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-[#E4E4E7] dark:border-[#27272A]">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl p-3 text-sm ${
                      msg.role === 'user'
                        ? 'ml-6 bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]'
                        : 'mr-4 border border-[#E4E4E7] bg-[#F7F7F8] text-[#09090B] dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-[#F4F4F5]'
                    }`}
                  >
                    <p className="leading-relaxed">{msg.content}</p>
                    {msg.kitchenPhraseNative && (
                      <div className="mt-2.5 border-t border-[#E4E4E7] pt-2 dark:border-[#27272A]">
                        <p className="font-thai text-sm font-semibold">
                          {msg.kitchenPhraseNative}
                        </p>
                        {msg.kitchenPhraseEnglish && (
                          <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mt-0.5">
                            {msg.kitchenPhraseEnglish}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {advisorNotice && (
              <p
                role="status"
                className="rounded-lg border border-[#FDE68A] bg-[#FEF3C7]/60 px-3 py-2 text-xs text-[#92400E] dark:border-[#92400E]/60 dark:bg-[#78350F]/30 dark:text-[#FCD34D]"
              >
                {advisorNotice}
              </p>
            )}

            <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-1">
              <label htmlFor="dish-advisor-input" className="sr-only">
                Ask the AI Dish Advisor about {dish.english_name}
              </label>
              <input
                id="dish-advisor-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask about ${dish.english_name}...`}
                className="min-h-[44px] flex-1 rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] px-3.5 text-sm text-[#09090B] placeholder:text-[#71717A] dark:border-[#27272A] dark:bg-[#0B0B0D] dark:text-white dark:placeholder:text-[#71717A]"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                aria-label="Send question to AI Dish Advisor"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#09090B] text-white hover:bg-[#27272A] disabled:opacity-40 dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </section>

          <SafetyDisclaimerBanner />
        </div>
      </div>
    </div>
  );
}
