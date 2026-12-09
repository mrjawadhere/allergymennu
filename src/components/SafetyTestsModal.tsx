import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, FlaskConical, Play, X } from 'lucide-react';
import { useAllergy } from '../context/AllergyContext';
import type { DiagnosticTestResult } from '../types/allergy';
import { runBuiltInSafetyDiagnostics } from '../utils/safetyDiagnostics';

export function SafetyTestsModal() {
  const {
    diagnosticsOpen,
    setDiagnosticsOpen,
    profile,
    readStoredProfile,
    simulateApiFailure,
  } = useAllergy();
  const navigate = useNavigate();
  const [results, setResults] = useState<DiagnosticTestResult[]>([]);

  useEffect(() => {
    if (diagnosticsOpen) {
      setResults(runBuiltInSafetyDiagnostics(profile, readStoredProfile));
    }
  }, [diagnosticsOpen, profile]);

  if (!diagnosticsOpen) return null;

  const passedCount = results.filter((r) => r.passed).length;

  const handleSimulateFailure = () => {
    simulateApiFailure();
    setDiagnosticsOpen(false);
    navigate('/scan');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="safety-tests-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-[#E4E4E7] bg-white p-6 shadow-xl dark:border-[#27272A] dark:bg-[#141418]">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E4E4E7] dark:border-[#27272A]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F4F4F5] text-[#09090B] dark:bg-[#27272A] dark:text-white">
              <FlaskConical className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="safety-tests-title"
                className="text-lg font-semibold text-[#09090B] dark:text-white"
              >
                Safety Engine Tests
              </h2>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] font-mono tabular-nums">
                {passedCount}/{results.length} deterministic checks passing
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDiagnosticsOpen(false)}
            aria-label="Close Safety Engine Tests"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#27272A] dark:hover:text-white"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
          {results.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#E4E4E7] bg-[#F7F7F8] p-3.5 dark:border-[#27272A] dark:bg-[#0B0B0D]"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-[#09090B] dark:text-white">
                  {item.name}
                </p>
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-mono font-semibold shrink-0 ${
                    item.passed
                      ? 'bg-[#DCFCE7] text-[#166534] dark:bg-[#14532D]/50 dark:text-[#86EFAC]'
                      : 'bg-[#FEE2E2] text-[#991B1B] dark:bg-[#7F1D1D]/50 dark:text-[#FCA5A5]'
                  }`}
                >
                  {item.passed ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {item.passed ? 'PASS' : 'FAIL'}
                </span>
              </div>
              <p className="mt-1 text-xs font-mono text-[#52525B] dark:text-[#A1A1AA]">
                {item.details}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-[#E4E4E7] dark:border-[#27272A] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleSimulateFailure}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#1F1F24] dark:text-white dark:hover:bg-[#27272A]"
          >
            Simulate API Error Recovery
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setResults(runBuiltInSafetyDiagnostics(profile, readStoredProfile))
              }
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#09090B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              Re-run Checks
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
