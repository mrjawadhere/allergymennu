import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CreditCard,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import { useAllergy } from '../context/AllergyContext';
import { VerdictBadge } from '../components/SafetyUI';
import type { SafetyStatus } from '../types/allergy';

const HERO_IMAGE = '/src/assets/images/hero_bangkok_dining_1796808889189.jpg';

const PREVIEW_DISHES: {
  id: string;
  original: string;
  english: string;
  price: string;
  verdict: SafetyStatus;
  seen: string;
  hidden: string;
  reason: string;
}[] = [
  {
    id: 'preview-avoid',
    original: 'ผัดไทย',
    english: 'Pad Thai',
    price: '100 THB',
    verdict: 'Avoid',
    seen: 'Rice noodles, egg, bean sprouts, crushed peanuts, tamarind',
    hidden: 'Cooking oil, shared wok residue',
    reason: 'Contains crushed peanuts in listed ingredients.',
  },
  {
    id: 'preview-ask',
    original: 'แกงเขียวหวาน',
    english: 'Green Curry',
    price: '120 THB',
    verdict: 'Ask',
    seen: 'Chicken, coconut milk, Thai eggplant, sweet basil',
    hidden: 'Green curry paste & cooking oil not listed on menu',
    reason: 'Green curry paste not listed on menu. Ask about hidden ingredients.',
  },
  {
    id: 'preview-safe',
    original: 'ข้าวหอมมะลิ',
    english: 'Jasmine Rice',
    price: '25 THB',
    verdict: 'Safe',
    seen: 'Steamed jasmine rice, water',
    hidden: 'Shared serving spoon cross-contact still unknown',
    reason: 'No peanuts in the listed ingredients. Kitchen practices still unknown.',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { loadSampleThaiMenu, loadSampleUrduMenu } = useAllergy();
  const [selectedPreview, setSelectedPreview] = useState(PREVIEW_DISHES[1]);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleTrySampleThai = () => {
    loadSampleThaiMenu('peanuts, including peanut oil');
    navigate('/results');
  };

  const handleTrySampleUrdu = () => {
    loadSampleUrduMenu('peanuts, including peanut oil');
    navigate('/results');
  };

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10 md:py-16 space-y-16 md:space-y-24">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
          <div className="space-y-4">
            <p className="text-sm font-medium text-[#52525B] dark:text-[#A1A1AA]">
              Travel Allergy Intelligence · Deterministic Safety Rules
            </p>
            <h1
              className="text-[clamp(2.25rem,4vw,3.75rem)] font-bold tracking-tight leading-[1.08] text-[#09090B] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Eat anywhere. Know every ingredient.
            </h1>
            <p className="text-base md:text-lg text-[#52525B] dark:text-[#A1A1AA] leading-relaxed max-w-xl">
              Point your camera at any foreign menu. Instant allergen intelligence,
              kitchen-ready translations, and zero guesswork.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/profile"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#09090B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#27272A] transition-colors whitespace-nowrap shrink-0 dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
            >
              <span>Create Allergy Profile</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>

            <Link
              to="/scan"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-5 py-3 text-sm font-semibold text-[#09090B] hover:bg-[#F4F4F5] transition-colors whitespace-nowrap shrink-0 dark:border-[#27272A] dark:bg-[#141418] dark:text-white dark:hover:bg-[#1F1F24]"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>Scan a Menu Now</span>
            </Link>

            <button
              type="button"
              onClick={handleTrySampleThai}
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold text-[#3F3F46] underline underline-offset-4 hover:text-[#09090B] transition-colors whitespace-nowrap shrink-0 dark:text-[#D4D4D8] dark:hover:text-white cursor-pointer"
            >
              Try Sample Thai Menu
            </button>

            <button
              type="button"
              onClick={handleTrySampleUrdu}
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold text-[#3F3F46] underline underline-offset-4 hover:text-[#09090B] transition-colors whitespace-nowrap shrink-0 dark:text-[#D4D4D8] dark:hover:text-white cursor-pointer"
            >
              Try Sample Urdu Menu
            </button>
          </div>
        </div>

        {/* Interactive Preview Card + Editorial Image */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="relative overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#141418] aspect-16/10">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE}
                alt="Traveler scanning a printed Thai restaurant menu at a sunlit bistro table"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center bg-[#F4F4F5] dark:bg-[#1F1F24] p-6 text-sm text-[#52525B] dark:text-[#A1A1AA]">
                Bangkok street-cafe menu scanning preview
              </div>
            )}
          </div>

          <div
            aria-label="Interactive dish safety preview"
            className="rounded-2xl border border-[#E4E4E7] bg-white p-5 dark:border-[#27272A] dark:bg-[#141418] space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                Live Verdict Preview · Allergy: peanuts, peanut oil
              </span>
              <div className="flex items-center gap-1 rounded-lg bg-[#F7F7F8] p-1 dark:bg-[#0B0B0D]">
                {PREVIEW_DISHES.map((dish) => {
                  const active = selectedPreview.id === dish.id;
                  return (
                    <button
                      key={dish.id}
                      type="button"
                      onClick={() => setSelectedPreview(dish)}
                      className={`min-h-[36px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white text-[#09090B] shadow-xs dark:bg-[#1F1F24] dark:text-white'
                          : 'text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white'
                      }`}
                    >
                      {dish.verdict}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-start justify-between gap-4 border-t border-[#E4E4E7] pt-3.5 dark:border-[#27272A]">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base font-semibold text-[#09090B] dark:text-white">
                    {selectedPreview.english}
                  </h2>
                  <span className="font-thai text-sm text-[#52525B] dark:text-[#A1A1AA]">
                    {selectedPreview.original}
                  </span>
                </div>
                <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  {selectedPreview.reason}
                </p>
              </div>
              <VerdictBadge verdict={selectedPreview.verdict} size="md" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#F7F7F8] p-3 dark:bg-[#0B0B0D]">
                <p className="font-semibold text-[#09090B] dark:text-white mb-1">
                  Seen on the menu
                </p>
                <p className="text-[#52525B] dark:text-[#A1A1AA]">
                  {selectedPreview.seen}
                </p>
              </div>
              <div className="rounded-xl bg-[#F7F7F8] p-3 dark:bg-[#0B0B0D]">
                <p className="font-semibold text-[#09090B] dark:text-white mb-1">
                  Possible, not shown
                </p>
                <p className="text-[#52525B] dark:text-[#A1A1AA]">
                  {selectedPreview.hidden}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Feature Grid */}
      <section aria-labelledby="capabilities-heading" className="space-y-6">
        <div className="space-y-2 max-w-2xl">
          <h2
            id="capabilities-heading"
            className="text-2xl md:text-3xl font-bold tracking-tight text-[#09090B] dark:text-white"
          >
            Built for high-stakes dining abroad
          </h2>
          <p className="text-sm md:text-base text-[#52525B] dark:text-[#A1A1AA]">
            Multimodal AI handles script transcription and culinary context. Pure,
            unit-tested code computes every safety verdict.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 rounded-2xl border border-[#E4E4E7] bg-white p-6 dark:border-[#27272A] dark:bg-[#141418] flex flex-col justify-between gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F7F8] text-[#09090B] dark:bg-[#1F1F24] dark:text-white">
              <Camera className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-[#09090B] dark:text-white">
                01. Live Camera & Photo Menu OCR
              </h3>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                Point your rear camera at printed, handwritten, or laminated menus.
                Extracts original script dishes, English translations, prices, and
                photo readability checks in seconds.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 dark:border-[#27272A] dark:bg-[#141418] flex flex-col justify-between gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F7F8] text-[#09090B] dark:bg-[#1F1F24] dark:text-white">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-[#09090B] dark:text-white">
                02. Deterministic Safety Rules
              </h3>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                AI reads; deterministic code decides. Any hidden sauce, low
                confidence, glare, or unrecognized term defaults straight to Ask.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 dark:border-[#27272A] dark:bg-[#141418] flex flex-col justify-between gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F7F8] text-[#09090B] dark:bg-[#1F1F24] dark:text-white">
              <MessageSquare className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-[#09090B] dark:text-white">
                03. Ask the AI Dish Advisor
              </h3>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                Tap any dish to ask about hidden curry pastes, cooking oils, or
                custom modification phrases in the local language.
              </p>
            </div>
          </div>

          <div className="md:col-span-2 rounded-2xl border border-[#E4E4E7] bg-white p-6 dark:border-[#27272A] dark:bg-[#141418] flex flex-col justify-between gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F7F8] text-[#09090B] dark:bg-[#1F1F24] dark:text-white">
              <CreditCard className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-[#09090B] dark:text-white">
                04. Table-Ready Waiter Card in 20+ Languages
              </h3>
              <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                Hand a full-screen, high-contrast native message across a busy
                table—complete with severity, cross-contact checks, Larger Text
                mode, and Read Aloud audio.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Workflow Strip */}
      <section aria-labelledby="workflow-heading" className="space-y-6">
        <h2
          id="workflow-heading"
          className="text-xl font-bold tracking-tight text-[#09090B] dark:text-white"
        >
          How it works at the table
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              step: '01',
              title: 'Set Allergy Passport',
              desc: 'Enter allergies once—saved locally on your device with synonym matching and severity.',
              to: '/profile',
            },
            {
              step: '02',
              title: 'Snap or Upload Menu',
              desc: 'Capture with your rear camera, upload a photo, or run the built-in Thai sample menu.',
              to: '/scan',
            },
            {
              step: '03',
              title: 'Order & Show Waiter Card',
              desc: 'Review Safe, Ask, and Avoid dishes sorted cleanly, then hand your card to the server.',
              to: '/waiter-card',
            },
          ].map((item) => (
            <Link
              key={item.step}
              to={item.to}
              className="group rounded-2xl border border-[#E4E4E7] bg-white p-5 hover:border-[#09090B] transition-colors dark:border-[#27272A] dark:bg-[#141418] dark:hover:border-white"
            >
              <span className="font-mono text-xs font-semibold text-[#71717A] dark:text-[#A1A1AA]">
                {item.step}
              </span>
              <h3 className="mt-2 text-base font-semibold text-[#09090B] dark:text-white flex items-center justify-between">
                <span>{item.title}</span>
                <ArrowRight
                  className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity"
                  aria-hidden="true"
                />
              </h3>
              <p className="mt-1.5 text-sm text-[#52525B] dark:text-[#A1A1AA]">
                {item.desc}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Trust & Privacy Strip */}
      <section className="rounded-2xl border border-[#E4E4E7] bg-white p-6 md:p-8 dark:border-[#27272A] dark:bg-[#141418]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-[#09090B] dark:text-white">
              Privacy-first & transparent by design
            </h2>
            <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
              Menu photographs are processed strictly in memory and never saved to
              disk or a database. Your Allergy Passport lives only in your browser.
              No scan replaces direct confirmation with kitchen staff.
            </p>
          </div>
          <div className="flex flex-wrap md:justify-end gap-3">
            <Link
              to="/profile"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#09090B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
            >
              Configure Allergy Passport
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
