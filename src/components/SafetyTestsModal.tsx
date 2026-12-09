import { useEffect, useRef, useState } from 'react';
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
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (diagnosticsOpen) {
      setResults(runBuiltInSafetyDiagnostics(profile, readStoredProfile));
    }
  }, [diagnosticsOpen, profile, readStoredProfile]);

  useEffect(() => {
    if (!diagnosticsOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDiagnosticsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previousFocusRef.current?.focus();
    };
  }, [diagnosticsOpen, setDiagnosticsOpen]);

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0F15]/45 backdrop-blur-[2px] p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) setDiagnosticsOpen(false);
      }}
    >
      <div className="animate-dialog-in surface-floating w-full max-w-2xl rounded-2xl p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-3">
            <FlaskConical
              className="w-5 h-5 text-[var(--accent)] shrink-0"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <div>
              <h2
                id="safety-tests-title"
                className="font-display text-lg font-semibold text-[var(--text-primary)]"
              >
                Safety engine tests
              </h2>
              <p className="text-xs text-[var(--text-secondary)] font-mono tabular-nums">
                {passedCount}/{results.length} deterministic checks passing
              </p>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => setDiagnosticsOpen(false)}
            aria-label="Close safety engine tests"
            className="btn-press inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-2 max-h-[55vh] overflow-y-auto pr-1">
          {results.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {item.name}
                </p>
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-mono font-semibold shrink-0 ${
                    item.passed
                      ? 'bg-[#E5F6EC] text-[#146538] dark:bg-[#123322] dark:text-[#7CD9A3]'
                      : 'bg-[#FDE9E9] text-[#961F24] dark:bg-[#381417] dark:text-[#EB9496]'
                  }`}
                >
                  {item.passed ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {item.passed ? 'Pass' : 'Fail'}
                </span>
              </div>
              <p className="mt-1 text-xs font-mono text-[var(--text-secondary)]">
                {item.details}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleSimulateFailure}
            className="btn-press inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-raised)] cursor-pointer"
          >
            Simulate API error recovery
          </button>

          <button
            type="button"
            onClick={() =>
              setResults(runBuiltInSafetyDiagnostics(profile, readStoredProfile))
            }
            className="btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[var(--accent)] pl-3.5 pr-4 py-2 text-xs font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Re-run checks</span>
          </button>
        </div>
      </div>
    </div>
  );
}
