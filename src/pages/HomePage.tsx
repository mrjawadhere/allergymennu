import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Camera, Volume2 } from 'lucide-react';
import { useAllergy } from '../context/AllergyContext';
import { VerdictBadge } from '../components/SafetyUI';
import type { SafetyStatus } from '../types/allergy';
import { isAlertableVerdict } from '../utils/verdictAlerts';

const HERO_IMAGE = '/src/assets/images/hero_bangkok_dining_1796808889189.jpg';

interface PreviewDish {
  id: string;
  script: 'thai' | 'urdu';
  tabLabel: string;
  original: string;
  english: string;
  price: string;
  verdict: SafetyStatus;
  seen: string;
  hidden: string;
  reason: string;
}

const PREVIEW_DISHES: PreviewDish[] = [
  {
    id: 'preview-avoid',
    script: 'thai',
    tabLabel: 'Avoid',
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
    script: 'thai',
    tabLabel: 'Ask',
    original: 'แกงเขียวหวาน',
    english: 'Green curry',
    price: '120 THB',
    verdict: 'Ask',
    seen: 'Chicken, coconut milk, Thai eggplant, sweet basil',
    hidden: 'Green curry paste and cooking oil not listed on menu',
    reason: 'Green curry paste not listed on menu. Ask about hidden ingredients.',
  },
  {
    id: 'preview-urdu-ask',
    script: 'urdu',
    tabLabel: 'Urdu · Ask',
    original: 'چکن کڑاہی',
    english: 'Chicken karahi',
    price: '1,200 PKR',
    verdict: 'Ask',
    seen: 'Chicken, tomatoes, ginger, green chilies',
    hidden: 'Cooking oil or ghee, karahi spice blend, shared wok',
    reason: 'Cooking oil or ghee not listed on menu. Ask about hidden ingredients.',
  },
  {
    id: 'preview-safe',
    script: 'thai',
    tabLabel: 'Safe',
    original: 'ข้าวหอมมะลิ',
    english: 'Jasmine rice',
    price: '25 THB',
    verdict: 'Safe',
    seen: 'Steamed jasmine rice, water',
    hidden: 'Shared serving spoon cross-contact still unknown',
    reason: 'No peanuts in the listed ingredients. Kitchen practices still unknown.',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { loadSampleThaiMenu, loadSampleUrduMenu, triggerVerdictAlert } =
    useAllergy();
  const [selectedPreview, setSelectedPreview] = useState<PreviewDish>(
    PREVIEW_DISHES[1]
  );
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
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-6xl px-4 sm:px-6 pt-7 pb-14 md:pt-12 md:pb-20 space-y-12 md:space-y-16 focus:outline-none"
    >
      {/* Band 1: Height-matched 12-column Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between gap-8 lg:py-1 animate-hero-rise">
          <div className="space-y-4">
            <h1
              className="font-display text-[clamp(2.2rem,3.6vw,3.3rem)] font-semibold tracking-[-0.025em] leading-[1.07] text-[var(--text-primary)] max-w-[15ch]"
              style={{ textWrap: 'balance' }}
            >
              Every foreign menu,{' '}
              <span className="text-[var(--accent)]">
                decoded before the first bite.
              </span>
            </h1>
            <p
              className="text-base sm:text-[17px] text-[var(--text-secondary)] leading-[1.6] max-w-[33rem]"
              style={{ textWrap: 'pretty' }}
            >
              Point your camera at Thai, Urdu, Japanese, or street-stall print.
              Deterministic rules inspect listed ingredients, flag hidden oils and
              pastes, sound distinct venue alerts, and prepare a waiter card.
            </p>
          </div>

          <div className="space-y-4 animate-hero-rise-delay-1">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
              <Link
                to="/scan"
                className="btn-press inline-flex w-full sm:w-auto min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-[var(--accent)] pl-5 pr-6 py-3 text-base sm:text-[17px] font-display font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0 shadow-[0_2px_8px_rgba(29,78,216,0.22)]"
              >
                <Camera className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
                <span>Scan a menu</span>
              </Link>

              <button
                type="button"
                onClick={handleTrySampleThai}
                className="btn-press inline-flex w-full sm:w-auto min-h-[52px] items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-raised)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Try sample Thai menu
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm pt-0.5">
              <button
                type="button"
                onClick={handleTrySampleUrdu}
                className="font-medium text-[var(--text-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--text-primary)] cursor-pointer transition-colors"
              >
                Try sample Urdu menu
              </button>
              <Link
                to="/profile"
                className="group inline-flex items-center gap-1.5 font-medium text-[var(--accent)] hover:underline underline-offset-4"
              >
                <span>Set your allergy passport</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>

        {/* Right Hero Stage: Full-height matched dining photograph with optical scan reticle */}
        <div className="lg:col-span-6 animate-hero-rise-delay-2">
          <div className="relative overflow-hidden rounded-2xl surface-card aspect-16/10 lg:aspect-auto lg:h-full min-h-[240px] lg:min-h-[360px]">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE}
                alt="Traveler scanning a printed Thai restaurant menu at a sunlit bistro table"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center bg-[var(--bg-raised)] p-6 text-sm text-[var(--text-secondary)]">
                Bangkok street-cafe menu scanning preview
              </div>
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/10"
            >
              <span className="absolute top-3.5 left-3.5 h-4 w-4 border-t-2 border-l-2 border-white/75 rounded-tl-sm" />
              <span className="absolute top-3.5 right-3.5 h-4 w-4 border-t-2 border-r-2 border-white/75 rounded-tr-sm" />
              <span className="absolute bottom-3.5 left-3.5 h-4 w-4 border-b-2 border-l-2 border-white/75 rounded-bl-sm" />
              <span className="absolute bottom-3.5 right-3.5 h-4 w-4 border-b-2 border-r-2 border-white/75 rounded-br-sm" />

              <div
                className="animate-hero-sweep absolute inset-x-0 top-0 h-20 border-b border-white/80"
                style={{
                  background:
                    'linear-gradient(to bottom, transparent, rgba(76, 116, 230, 0.22))',
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Full-width Interactive Dish Decoder Showcase */}
      <section
        aria-label="Interactive dish safety preview"
        className="surface-floating rounded-2xl p-5 sm:p-7 space-y-5"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 border-b border-[var(--border-hairline)] pb-4">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Live verdict decoder
            </h2>
            <span className="text-xs text-[var(--text-muted)]">
              Sample profile: peanuts, including peanut oil
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Preview dish verdicts"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-raised)] p-1 self-start md:self-auto"
          >
            {PREVIEW_DISHES.map((dish) => {
              const active = selectedPreview.id === dish.id;
              return (
                <button
                  key={dish.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedPreview(dish)}
                  className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(14,20,32,0.08)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {dish.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div
          key={selectedPreview.id}
          className="animate-verdict-swap grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
        >
          <div className="md:col-span-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-baseline gap-2.5 min-w-0">
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  {selectedPreview.english}
                </h3>
                <span
                  dir={selectedPreview.script === 'urdu' ? 'rtl' : undefined}
                  className={`${
                    selectedPreview.script === 'urdu'
                      ? 'font-urdu text-base leading-normal!'
                      : 'font-thai text-sm'
                  } text-[var(--text-secondary)]`}
                >
                  {selectedPreview.original}
                </span>
              </div>
              <VerdictBadge verdict={selectedPreview.verdict} size="md" />
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {selectedPreview.reason}
            </p>

            {isAlertableVerdict(selectedPreview.verdict) && (
              <div className="pt-0.5">
                <button
                  type="button"
                  onClick={() =>
                    void triggerVerdictAlert(selectedPreview.verdict, {
                      force: true,
                    })
                  }
                  className="btn-press inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Hear {selectedPreview.verdict} alert tone</span>
                </button>
              </div>
            )}
          </div>

          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5 md:border-s md:border-[var(--border-hairline)] md:ps-6 text-xs sm:text-[13px]">
            <div className="space-y-1.5">
              <p className="font-semibold text-[var(--text-primary)]">
                Seen on the menu
              </p>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                {selectedPreview.seen}
              </p>
            </div>
            <div className="space-y-1.5 sm:border-s sm:border-[var(--border-hairline)] sm:ps-5">
              <p className="font-semibold text-[var(--text-primary)]">
                Possible, not shown
              </p>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                {selectedPreview.hidden}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Band 3: Three steps at the table */}
      <section aria-labelledby="workflow-heading" className="space-y-7">
        <div className="max-w-2xl space-y-2">
          <h2
            id="workflow-heading"
            className="font-display text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]"
            style={{ textWrap: 'balance' }}
          >
            From unfamiliar menu to safe order in three steps
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">
            Set your allergens once on your device, scan any printed or handwritten menu, and hand a native waiter card across the table.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 md:gap-8">
          {[
            {
              step: '01',
              title: 'Set your allergy passport',
              desc: 'Enter avoided ingredients, severity, EpiPen notes, and audible warning tones once. Synonyms catch terms like groundnut, arachis oil, and satay.',
              cta: 'Open passport',
              to: '/profile',
            },
            {
              step: '02',
              title: 'Snap or upload any menu',
              desc: 'Use your rear camera or pick a photo. Multimodal vision transcribes foreign dishes while deterministic rules classify each plate as Safe, Ask, or Avoid.',
              cta: 'Open scanner',
              to: '/scan',
            },
            {
              step: '03',
              title: 'Confirm with your waiter card',
              desc: 'Switch between Urdu, Thai, Japanese, Spanish, French, Italian, Korean, and Mandarin with large text, spoken audio, and cross-contact checks.',
              cta: 'Open waiter card',
              to: '/waiter-card',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="border-t border-[var(--border-hairline)] pt-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <span className="font-mono text-xs font-medium tabular-nums text-[var(--text-muted)]">
                  {item.step}
                </span>
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  {item.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {item.desc}
                </p>
              </div>
              <Link
                to={item.to}
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline underline-offset-4 w-fit"
              >
                <span>{item.cta}</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Band 4: Architecture guarantee & instant demo launchpad */}
      <section
        aria-labelledby="guarantee-heading"
        className="surface-card rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-5 space-y-3">
          <h2
            id="guarantee-heading"
            className="font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]"
            style={{ textWrap: 'balance' }}
          >
            AI reads the menu. Pure code decides safety.
          </h2>
          <p
            className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed"
            style={{ textWrap: 'pretty' }}
          >
            Language models never override your safety rules. Hidden curry pastes,
            unlisted cooking oils, blurry text, or unknown allergens always default to{' '}
            <strong className="font-semibold text-[var(--text-primary)]">Ask</strong>.
          </p>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
            Photographs are analyzed strictly in memory and never stored to disk or databases. No scan replaces direct kitchen confirmation.
          </p>
        </div>

        <div className="lg:col-span-7 divide-y divide-[var(--border-hairline)] border-t lg:border-t-0 lg:border-s border-[var(--border-hairline)] pt-5 lg:pt-0 lg:ps-8">
          <div className="py-4 first:pt-0 flex items-center justify-between gap-4">
            <div className="space-y-0.5 min-w-0">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Sample Thai menu
              </p>
              <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                8 dishes · Peanut allergy demo (2 Safe, 4 Ask, 2 Avoid)
              </p>
            </div>
            <button
              type="button"
              onClick={handleTrySampleThai}
              className="group btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--ink-btn)] px-4 py-2 text-xs font-semibold text-[var(--ink-btn-fg)] hover:bg-[var(--ink-btn-hover)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Run Thai demo</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="py-4 flex items-center justify-between gap-4">
            <div className="space-y-0.5 min-w-0">
              <p className="text-sm font-semibold text-[var(--text-primary)] whitespace-nowrap">
                Sample Urdu menu{' '}
                <span className="font-urdu text-sm leading-none! text-[var(--text-secondary)] ms-1">
                  اردو
                </span>
              </p>
              <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                8 dishes · Peanut allergy demo (2 Safe, 4 Ask, 2 Avoid)
              </p>
            </div>
            <button
              type="button"
              onClick={handleTrySampleUrdu}
              className="group btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Run Urdu demo</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="py-4 last:pb-0 flex items-center justify-between gap-4">
            <div className="space-y-0.5 min-w-0">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Pre-loaded traveler details
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Customize name, allergen synonyms, severity, EpiPen, and alert tones
              </p>
            </div>
            <Link
              to="/profile"
              className="group inline-flex min-h-[40px] items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              <span>Edit passport</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
