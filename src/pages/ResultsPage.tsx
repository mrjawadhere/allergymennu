import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Check,
  ChevronRight,
  CreditCard,
  FileText,
  HelpCircle,
  X,
} from 'lucide-react';
import { DishDetailDrawer } from '../components/DishDetailDrawer';
import { SafetyDisclaimerBanner, VerdictBadge } from '../components/SafetyUI';
import { useAllergy } from '../context/AllergyContext';
import type { DishEvaluation, SafetyStatus } from '../types/allergy';

type FilterTab = 'all' | SafetyStatus;

export function ResultsPage() {
  const { safetyReport, profile, loadSampleThaiMenu, loadSampleUrduMenu } =
    useAllergy();
  const [filter, setFilter] = useState<FilterTab>('all');
  const [selectedDish, setSelectedDish] = useState<DishEvaluation | null>(null);

  if (!safetyReport) {
    return (
      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-10 md:py-16 space-y-6">
        <SafetyDisclaimerBanner />
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-8 text-center dark:border-[#27272A] dark:bg-[#141418] space-y-4">
          <h1 className="text-2xl font-bold text-[#09090B] dark:text-white">
            No menu scanned yet
          </h1>
          <p className="text-sm text-[#52525B] dark:text-[#A1A1AA] max-w-md mx-auto">
            Scan a restaurant menu photo or load the built-in Sample Thai or Urdu
            Menu to review Safe, Ask, and Avoid verdicts.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/scan"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#09090B] px-5 py-3 text-sm font-semibold text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B]"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>Go to Scanner</span>
            </Link>
            <button
              type="button"
              onClick={() => loadSampleThaiMenu()}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] px-5 py-3 text-sm font-semibold text-[#09090B] hover:bg-[#E4E4E7]/70 dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-white cursor-pointer"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Load Sample Thai Menu</span>
            </button>
            <button
              type="button"
              onClick={() => loadSampleUrduMenu()}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] px-5 py-3 text-sm font-semibold text-[#09090B] hover:bg-[#E4E4E7]/70 dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-white cursor-pointer"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Load Sample Urdu Menu</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  const filteredEvaluations =
    filter === 'all'
      ? safetyReport.evaluations
      : safetyReport.evaluations.filter((e) => e.verdict === filter);

  const tabs: {
    key: FilterTab;
    label: string;
    count: number;
    icon?: typeof Check;
  }[] = [
    { key: 'all', label: 'All', count: safetyReport.counts.all },
    { key: 'Safe', label: 'Safe', count: safetyReport.counts.Safe, icon: Check },
    {
      key: 'Ask',
      label: 'Ask',
      count: safetyReport.counts.Ask,
      icon: HelpCircle,
    },
    { key: 'Avoid', label: 'Avoid', count: safetyReport.counts.Avoid, icon: X },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 md:py-10 space-y-6">
      <SafetyDisclaimerBanner isSample={safetyReport.isSample} />

      {/* Header + Summary Bento Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono text-[#71717A] dark:text-[#A1A1AA]">
            {safetyReport.detectedLanguage} menu · Photo quality:{' '}
            {safetyReport.photoQuality} · Allergy: {profile.allergyText}
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#09090B] dark:text-white">
            Menu Safety Breakdown
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/scan"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E4E4E7] bg-white px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#141418] dark:text-white whitespace-nowrap shrink-0"
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>Scan Another</span>
          </Link>
          <Link
            to="/waiter-card"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#09090B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] whitespace-nowrap shrink-0"
          >
            <CreditCard className="w-4 h-4" aria-hidden="true" />
            <span>Open Waiter Card</span>
          </Link>
        </div>
      </div>

      {/* Summary Counts Grid */}
      <section
        aria-label="Verdict summary counts"
        className="grid grid-cols-2 sm:grid-cols-4 gap-3"
      >
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-4 dark:border-[#27272A] dark:bg-[#141418]">
          <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">Total Dishes</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#09090B] dark:text-white">
            {safetyReport.counts.all}
          </p>
        </div>
        <div className="rounded-2xl border border-[#BBF7D0] bg-[#DCFCE7]/50 p-4 dark:border-[#166534]/50 dark:bg-[#14532D]/25">
          <p className="text-xs font-medium text-[#166534] dark:text-[#86EFAC]">
            ✓ Safe (Listed Clear)
          </p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#166534] dark:text-[#86EFAC]">
            {safetyReport.counts.Safe}
          </p>
        </div>
        <div className="rounded-2xl border border-[#FDE68A] bg-[#FEF3C7]/50 p-4 dark:border-[#92400E]/50 dark:bg-[#78350F]/25">
          <p className="text-xs font-medium text-[#92400E] dark:text-[#FCD34D]">
            ? Ask Kitchen
          </p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#92400E] dark:text-[#FCD34D]">
            {safetyReport.counts.Ask}
          </p>
        </div>
        <div className="rounded-2xl border border-[#FECACA] bg-[#FEE2E2]/50 p-4 dark:border-[#991B1B]/50 dark:bg-[#7F1D1D]/25">
          <p className="text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]">
            ✕ Avoid
          </p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#991B1B] dark:text-[#FCA5A5]">
            {safetyReport.counts.Avoid}
          </p>
        </div>
      </section>

      {/* Interactive Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter dishes by safety verdict"
        className="flex flex-wrap items-center gap-2"
      >
        {tabs.map((tab) => {
          const active = filter === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.key)}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'border-[#09090B] bg-[#09090B] text-white dark:border-white dark:bg-white dark:text-[#09090B]'
                  : 'border-[#E4E4E7] bg-white text-[#3F3F46] hover:border-[#09090B]/40 dark:border-[#27272A] dark:bg-[#141418] dark:text-[#D4D4D8]'
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{tab.label}</span>
              <span className="font-mono tabular-nums text-xs opacity-80">
                ({tab.count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Sorted Dish List */}
      {filteredEvaluations.length === 0 ? (
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-8 text-center text-sm text-[#52525B] dark:border-[#27272A] dark:bg-[#141418] dark:text-[#A1A1AA]">
          No dishes match the {filter} filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredEvaluations.map((ev) => (
            <button
              key={ev.dish.id}
              type="button"
              onClick={() => setSelectedDish(ev)}
              className="group text-left rounded-2xl border border-[#E4E4E7] bg-white p-5 hover:border-[#09090B] transition-colors dark:border-[#27272A] dark:bg-[#141418] dark:hover:border-white flex flex-col justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h2 className="text-base font-bold text-[#09090B] dark:text-white">
                      {ev.dish.english_name}
                    </h2>
                    <span
                      dir={
                        safetyReport.detectedLanguage.toLowerCase() === 'urdu'
                          ? 'rtl'
                          : undefined
                      }
                      className={`${
                        safetyReport.detectedLanguage.toLowerCase() === 'urdu'
                          ? 'font-urdu text-base'
                          : 'font-thai text-sm'
                      } text-[#52525B] dark:text-[#A1A1AA]`}
                    >
                      {ev.dish.original_name}
                    </span>
                  </div>
                  {ev.dish.price && (
                    <p className="text-xs font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA]">
                      {ev.dish.price}
                    </p>
                  )}
                </div>
                <VerdictBadge verdict={ev.verdict} />
              </div>

              <div className="flex items-end justify-between gap-3 border-t border-[#E4E4E7] pt-3 dark:border-[#27272A]">
                <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                  {ev.reason}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#09090B] dark:text-white shrink-0">
                  <span>Inspect</span>
                  <ChevronRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      <DishDetailDrawer
        evaluation={selectedDish}
        detectedLanguage={safetyReport.detectedLanguage}
        onClose={() => setSelectedDish(null)}
      />
    </main>
  );
}
