import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Check,
  ChevronRight,
  CreditCard,
  FileText,
  HelpCircle,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { DishDetailDrawer } from '../components/DishDetailDrawer';
import { SafetyDisclaimerBanner, VerdictBadge } from '../components/SafetyUI';
import { useAllergy } from '../context/AllergyContext';
import type { DishEvaluation, SafetyStatus } from '../types/allergy';
import {
  ALERT_PRESET_META,
  isAlertableVerdict,
  pickMenuSummaryAlertVerdict,
  type AlertTonePreset,
} from '../utils/verdictAlerts';

type FilterTab = 'all' | SafetyStatus;

export function ResultsPage() {
  const {
    safetyReport,
    profile,
    loadSampleThaiMenu,
    loadSampleUrduMenu,
    alertEnabled,
    toggleAlertEnabled,
    alertPreset,
    setAlertPreset,
    lastAlertEvent,
    triggerVerdictAlert,
  } = useAllergy();
  const [filter, setFilter] = useState<FilterTab>('all');
  const [selectedDish, setSelectedDish] = useState<DishEvaluation | null>(null);
  const lastSummaryAlertKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!safetyReport) {
      lastSummaryAlertKeyRef.current = null;
      return;
    }
    const reportKey = `${safetyReport.detectedLanguage}:${safetyReport.evaluations
      .map((e) => `${e.dish.id}:${e.verdict}`)
      .join(',')}`;
    if (lastSummaryAlertKeyRef.current === reportKey) return;
    lastSummaryAlertKeyRef.current = reportKey;

    const summaryVerdict = pickMenuSummaryAlertVerdict(safetyReport.counts);
    if (summaryVerdict && alertEnabled) {
      void triggerVerdictAlert(summaryVerdict);
    }
  }, [safetyReport, alertEnabled, triggerVerdictAlert]);

  if (!safetyReport) {
    return (
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-4xl px-4 sm:px-6 py-8 md:py-12 space-y-6 focus:outline-none"
      >
        <SafetyDisclaimerBanner />
        <div className="surface-card rounded-2xl p-8 sm:p-10 text-center space-y-4">
          <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            No menu scanned yet
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
            Scan a restaurant menu photo or load the built-in Sample Thai or Urdu
            Menu to review Safe, Ask, and Avoid verdicts.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/scan"
              className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[var(--accent)] pl-4 pr-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>Go to scanner</span>
            </Link>
            <button
              type="button"
              onClick={() => loadSampleThaiMenu()}
              className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] pl-4 pr-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Load sample Thai menu</span>
            </button>
            <button
              type="button"
              onClick={() => loadSampleUrduMenu()}
              className="btn-press inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] pl-4 pr-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Load sample Urdu menu</span>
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

  const isUrduMenu = safetyReport.detectedLanguage.toLowerCase() === 'urdu';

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
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-6xl px-4 sm:px-6 py-7 md:py-10 space-y-6 focus:outline-none"
    >
      <SafetyDisclaimerBanner isSample={safetyReport.isSample} />

      {/* Header + Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {safetyReport.detectedLanguage} menu · Photo quality: {safetyReport.photoQuality} · Allergy: {profile.allergyText}
          </p>
          <h1
            className="font-display text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]"
            style={{ textWrap: 'balance' }}
          >
            Menu safety breakdown
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/scan"
            className="btn-press inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] pl-3.5 pr-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] whitespace-nowrap shrink-0"
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>Scan another</span>
          </Link>
          <Link
            to="/waiter-card"
            className="btn-press inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[var(--accent)] pl-3.5 pr-4 py-2 text-xs font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0"
          >
            <CreditCard className="w-4 h-4" aria-hidden="true" />
            <span>Open waiter card</span>
          </Link>
        </div>
      </div>

      {/* Unified 4-Column Summary Ledger (single elevated card, hairline splits) */}
      <section
        aria-label="Verdict summary counts"
        className="surface-card rounded-2xl grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-hairline)]"
      >
        <div className="p-4 sm:p-5 space-y-1.5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Total dishes
          </p>
          <p className="font-display text-[28px] leading-none font-semibold tabular-nums text-[var(--text-primary)]">
            {safetyReport.counts.all}
          </p>
        </div>
        <div className="p-4 sm:p-5 space-y-1.5">
          <p className="text-xs font-medium text-[#146538] dark:text-[#7CD9A3]">
            ✓ Safe (listed clear)
          </p>
          <p className="font-display text-[28px] leading-none font-semibold tabular-nums text-[#146538] dark:text-[#7CD9A3]">
            {safetyReport.counts.Safe}
          </p>
        </div>
        <div className="p-4 sm:p-5 space-y-1.5">
          <p className="text-xs font-medium text-[#87490A] dark:text-[#ECC068]">
            ? Ask kitchen
          </p>
          <p className="font-display text-[28px] leading-none font-semibold tabular-nums text-[#87490A] dark:text-[#ECC068]">
            {safetyReport.counts.Ask}
          </p>
        </div>
        <div className="p-4 sm:p-5 space-y-1.5">
          <p className="text-xs font-medium text-[#961F24] dark:text-[#EB9496]">
            ✕ Avoid
          </p>
          <p className="font-display text-[28px] leading-none font-semibold tabular-nums text-[#961F24] dark:text-[#EB9496]">
            {safetyReport.counts.Avoid}
          </p>
        </div>
      </section>

      {/* Audible Safety Alerts Control Bar (for noisy restaurants) */}
      <section
        aria-label="Audible safety alert controls"
        className="surface-card rounded-2xl px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={toggleAlertEnabled}
            aria-pressed={alertEnabled}
            className={`btn-press inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              alertEnabled
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-inset)] text-[var(--text-secondary)]'
            }`}
          >
            {alertEnabled ? (
              <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {alertEnabled ? 'Sound alerts: On' : 'Sound alerts: Muted'}
            </span>
          </button>

          <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span className="font-medium">Tone:</span>
            <select
              aria-label="Alert tone profile"
              value={alertPreset}
              onChange={(e) =>
                setAlertPreset(e.target.value as AlertTonePreset)
              }
              className="min-h-[36px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
            >
              {(Object.keys(ALERT_PRESET_META) as AlertTonePreset[]).map(
                (key) => (
                  <option key={key} value={key}>
                    {ALERT_PRESET_META[key].label}
                  </option>
                )
              )}
            </select>
          </label>

          {lastAlertEvent && (
            <span
              role="status"
              aria-live="polite"
              className="text-xs font-mono text-[var(--text-muted)]"
            >
              Last tone: {lastAlertEvent.verdict} ({ALERT_PRESET_META[lastAlertEvent.preset].label})
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void triggerVerdictAlert('Avoid', { force: true })}
            className="btn-press inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#F8C1C3] bg-[#FDE9E9] px-3 py-1 text-xs font-semibold text-[#961F24] hover:brightness-97 dark:border-[#632428] dark:bg-[#381417] dark:text-[#EB9496] cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Play Avoid tone</span>
          </button>
          <button
            type="button"
            onClick={() => void triggerVerdictAlert('Ask', { force: true })}
            className="btn-press inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#F7DA9C] bg-[#FEF3DB] px-3 py-1 text-xs font-semibold text-[#87490A] hover:brightness-97 dark:border-[#5D3F14] dark:bg-[#32220C] dark:text-[#ECC068] cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Play Ask tone</span>
          </button>
        </div>
      </section>

      {/* Segmented Interactive Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter dishes by safety verdict"
        className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[var(--bg-raised)] p-1"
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
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg pl-3 pr-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(14,20,32,0.08)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{tab.label}</span>
              <span className="tabular-nums text-[var(--text-muted)]">
                ({tab.count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Sorted Dish List */}
      {filteredEvaluations.length === 0 ? (
        <div className="surface-card rounded-2xl p-8 text-center space-y-3">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            No {filter} dishes on this menu
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            Clear the active filter to review all {safetyReport.counts.all} extracted dishes.
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="btn-press inline-flex min-h-[38px] items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-4 py-1.5 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            Show all dishes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEvaluations.map((ev) => (
            <button
              key={ev.dish.id}
              type="button"
              onClick={() => {
                setSelectedDish(ev);
                if (isAlertableVerdict(ev.verdict)) {
                  void triggerVerdictAlert(ev.verdict);
                }
              }}
              className="group surface-card text-left rounded-2xl p-5 hover:bg-[var(--bg-inset)]/40 transition-colors duration-150 flex flex-col justify-between gap-3.5 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {ev.dish.english_name}
                    </h2>
                    <span
                      dir={isUrduMenu ? 'rtl' : undefined}
                      className={`${
                        isUrduMenu ? 'font-urdu text-base' : 'font-thai text-sm'
                      } text-[var(--text-secondary)]`}
                    >
                      {ev.dish.original_name}
                    </span>
                  </div>
                  {ev.dish.price && (
                    <p className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                      {ev.dish.price}
                    </p>
                  )}
                </div>
                <VerdictBadge verdict={ev.verdict} />
              </div>

              <div className="flex items-end justify-between gap-3 border-t border-[var(--border-hairline)] pt-3">
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {ev.reason}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] shrink-0">
                  <span>Inspect</span>
                  <ChevronRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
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
