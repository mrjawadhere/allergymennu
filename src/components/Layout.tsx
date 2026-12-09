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
  { to: '/waiter-card', label: 'Waiter Card', icon: CreditCard },
] as const;

export function Navbar() {
  const location = useLocation();
  const { theme, toggleTheme } = useAllergy();

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E4E7] bg-[#F7F7F8]/90 backdrop-blur-md dark:border-[#27272A] dark:bg-[#0B0B0D]/90">
      <div className="mx-auto flex h-14 md:h-16 max-w-6xl items-center justify-between gap-4 md:gap-8 px-4 sm:px-6">
        {/* Zone 1: Single clean wordmark */}
        <Link
          to="/"
          className="text-lg font-bold tracking-tight text-[#09090B] dark:text-[#F4F4F5] whitespace-nowrap shrink-0"
        >
          AllergyMenu
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
                  active
                    ? 'text-[#09090B] underline decoration-2 underline-offset-8 dark:text-white'
                    : 'text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Theme switch + primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#09090B] hover:bg-[#F4F4F5] transition-colors dark:border-[#27272A] dark:bg-[#141418] dark:text-[#F4F4F5] dark:hover:bg-[#1F1F24]"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <Link
            to="/scan"
            className="hidden sm:inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#09090B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#27272A] transition-colors whitespace-nowrap shrink-0 dark:bg-white dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
          >
            Scan a Menu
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
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#E4E4E7] bg-white/95 backdrop-blur-md dark:border-[#27272A] dark:bg-[#141418]/95"
    >
      <div className="grid grid-cols-5 h-16 items-center">
        {NAV_ITEMS.map((item) => {
          const active = location.pathname === item.to;
          const Icon = item.icon;
          const shortLabel = item.label === 'Waiter Card' ? 'Card' : item.label;
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-label={item.label}
              className={`flex flex-col items-center justify-center min-h-[48px] px-1 text-[11px] font-medium transition-colors ${
                active
                  ? 'text-[#09090B] font-semibold dark:text-white'
                  : 'text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" aria-hidden="true" />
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
    <footer className="border-t border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#141418] pb-24 md:pb-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5 max-w-xl">
          <p className="text-sm font-semibold text-[#09090B] dark:text-white">
            AllergyMenu
          </p>
          <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
            Menu photos are processed strictly in memory and never stored to disk or databases.
            Menu scan is a guide—always confirm ingredients and kitchen cross-contact with your server.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
          <Link to="/profile" className="hover:text-[#09090B] dark:hover:text-white py-2">
            Allergy Passport
          </Link>
          <Link to="/scan" className="hover:text-[#09090B] dark:hover:text-white py-2">
            Scanner
          </Link>
          <Link to="/waiter-card" className="hover:text-[#09090B] dark:hover:text-white py-2">
            Waiter Card
          </Link>
          <button
            type="button"
            onClick={() => setDiagnosticsOpen(true)}
            className="hover:text-[#09090B] dark:hover:text-white underline underline-offset-4 py-2 cursor-pointer"
          >
            Safety Engine Tests
          </button>
        </div>
      </div>
    </footer>
  );
}
