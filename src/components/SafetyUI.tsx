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
    Safe: 'bg-[#E5F6EC] text-[#146538] border-[#BBE7CD] dark:bg-[#123322] dark:text-[#7CD9A3] dark:border-[#1E5236]',
    Ask: 'bg-[#FEF3DB] text-[#87490A] border-[#F7DA9C] dark:bg-[#32220C] dark:text-[#ECC068] dark:border-[#5D3F14]',
    Avoid:
      'bg-[#FDE9E9] text-[#961F24] border-[#F8C1C3] dark:bg-[#381417] dark:text-[#EB9496] dark:border-[#632428]',
  };

  const Icon =
    verdict === 'Safe' ? Check : verdict === 'Ask' ? HelpCircle : X;

  const sizeClass =
    size === 'md'
      ? 'pl-2.5 pr-3 py-1 text-xs font-semibold gap-1.5'
      : 'pl-2 pr-2.5 py-0.5 text-xs font-semibold gap-1';

  return (
    <span
      className={`inline-flex items-center rounded-md border whitespace-nowrap shrink-0 ${sizeClass} ${styles[verdict]}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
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
        className="flex items-start gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--text-secondary)]"
      >
        <AlertTriangle
          className="w-4 h-4 mt-0.5 shrink-0 text-[#87490A] dark:text-[#ECC068]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <p className="leading-snug font-medium text-[var(--text-primary)]">{SAFETY_DISCLAIMER}</p>
      </div>

      {isSample && (
        <div
          role="note"
          aria-label="Sample data notice"
          className="flex items-center justify-between gap-2 rounded-xl border border-[#F7DA9C] bg-[#FEF3DB]/70 px-4 py-2 text-xs font-medium text-[#87490A] dark:border-[#5D3F14] dark:bg-[#32220C]/80 dark:text-[#ECC068]"
        >
          <span>{SAMPLE_DATA_NOTICE}</span>
        </div>
      )}
    </div>
  );
}
