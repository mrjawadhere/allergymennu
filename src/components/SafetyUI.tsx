import { AlertTriangle, Check, HelpCircle, X } from 'lucide-react';
import type { SafetyStatus } from '../types/allergy';
import { SAFETY_DISCLAIMER, SAMPLE_DATA_NOTICE } from '../data/sampleThaiMenu';

export function VerdictBadge({
  verdict,
  size = 'sm',
}: {
  verdict: SafetyStatus;
  size?: 'sm' | 'md';
}) {
  const styles: Record<SafetyStatus, string> = {
    Safe: 'bg-[#DCFCE7] text-[#166534] border-[#BBF7D0] dark:bg-[#14532D]/45 dark:text-[#86EFAC] dark:border-[#166534]/60',
    Ask: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A] dark:bg-[#78350F]/45 dark:text-[#FCD34D] dark:border-[#92400E]/60',
    Avoid:
      'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA] dark:bg-[#7F1D1D]/45 dark:text-[#FCA5A5] dark:border-[#991B1B]/60',
  };

  const Icon =
    verdict === 'Safe' ? Check : verdict === 'Ask' ? HelpCircle : X;

  const sizeClass =
    size === 'md'
      ? 'px-3 py-1 text-xs font-semibold gap-1.5'
      : 'px-2.5 py-0.5 text-xs font-semibold gap-1';

  return (
    <span
      className={`inline-flex items-center rounded-md border whitespace-nowrap shrink-0 ${sizeClass} ${styles[verdict]}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{verdict}</span>
    </span>
  );
}

export function SafetyDisclaimerBanner({
  isSample = false,
  className = '',
}: {
  isSample?: boolean;
  className?: string;
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      <div
        role="note"
        aria-label="Food safety reminder"
        className="flex items-start gap-2.5 rounded-xl border border-[#E4E4E7] bg-white px-4 py-3 text-sm text-[#3F3F46] dark:border-[#27272A] dark:bg-[#141418] dark:text-[#D4D4D8]"
      >
        <AlertTriangle
          className="w-4 h-4 mt-0.5 shrink-0 text-[#92400E] dark:text-[#FCD34D]"
          aria-hidden="true"
        />
        <p className="leading-snug font-medium">{SAFETY_DISCLAIMER}</p>
      </div>

      {isSample && (
        <div
          role="note"
          aria-label="Sample data notice"
          className="flex items-center justify-between gap-2 rounded-xl border border-[#FDE68A] bg-[#FEF3C7]/60 px-4 py-2 text-xs font-medium text-[#92400E] dark:border-[#92400E]/60 dark:bg-[#78350F]/30 dark:text-[#FCD34D]"
        >
          <span>{SAMPLE_DATA_NOTICE}</span>
        </div>
      )}
    </div>
  );
}
