import { Link, useLocation } from 'react-router-dom';
import {
  Camera,
  CreditCard,
  Home,
  ListChecks,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { useAllergy } from '../context/AllergyContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/profile', label: 'Passport', icon: ShieldCheck },
  { to: '/scan', label: 'Scan', icon: Camera },
  { to: '/results', label: 'Results', icon: ListChecks },
  { to: '/waiter-card', label: 'Waiter card', icon: CreditCard },
] as const;

export function Navbar() {
  const location = useLocation();
  const { theme, toggleTheme } = useAllergy();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-page)]/92 backdrop-blur-md">
      <div className="mx-auto flex h-13 md:h-16 max-w-6xl items-center justify-between gap-4 md:gap-8 px-4 sm:px-6">
        <Link
          to="/"
          className="font-display text-[17px] font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
        >
          AllergyMenu
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                  active
                    ? 'text-[var(--text-primary)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[var(--accent)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="btn-press inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-[17px] h-[17px]" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Moon className="w-[17px] h-[17px]" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>

          <Link
            to="/scan"
            className="btn-press hidden sm:inline-flex min-h-[38px] items-center justify-center rounded-lg bg-[var(--accent)] px-4 py-2 text-[13px] font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] whitespace-nowrap shrink-0"
          >
            Scan menu
          </Link>
        </div>
      </div>
    </header>
  );
}

export function MobileDock() {
  const location = useLocation();

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border-hairline)] bg-[var(--bg-card)]/95 backdrop-blur-md"
    >
      <div className="grid grid-cols-5 h-14 items-center">
        {NAV_ITEMS.map((item) => {
          const active = location.pathname === item.to;
          const Icon = item.icon;
          const shortLabel = item.label === 'Waiter card' ? 'Card' : item.label;
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-label={item.label}
              className={`flex flex-col items-center justify-center min-h-[44px] px-1 text-[11px] font-medium transition-colors duration-150 ${
                active
                  ? 'text-[var(--accent)] font-semibold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-[18px] h-[18px] mb-0.5" strokeWidth={1.7} aria-hidden="true" />
              <span className="truncate max-w-full">{shortLabel}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function Footer() {
  const { setDiagnosticsOpen } = useAllergy();

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-card)] pb-20 md:pb-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5 max-w-xl">
          <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
            AllergyMenu
          </p>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Menu photos are processed strictly in memory and never stored to disk or databases.
            Menu scan is a guide—always confirm ingredients and kitchen cross-contact with your server.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[var(--text-secondary)]">
          <Link to="/profile" className="hover:text-[var(--text-primary)] py-2 transition-colors whitespace-nowrap">
            Allergy passport
          </Link>
          <Link to="/scan" className="hover:text-[var(--text-primary)] py-2 transition-colors whitespace-nowrap">
            Scanner
          </Link>
          <Link to="/waiter-card" className="hover:text-[var(--text-primary)] py-2 transition-colors whitespace-nowrap">
            Waiter card
          </Link>
          <button
            type="button"
            onClick={() => setDiagnosticsOpen(true)}
            className="hover:text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-4 py-2 cursor-pointer transition-colors whitespace-nowrap"
          >
            Safety engine tests
          </button>
        </div>
      </div>
    </footer>
  );
}
