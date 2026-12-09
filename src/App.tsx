import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer, MobileDock, Navbar } from './components/Layout';
import { SafetyTestsModal } from './components/SafetyTestsModal';
import { AllergyProvider } from './context/AllergyContext';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { ResultsPage } from './pages/ResultsPage';
import { ScanPage } from './pages/ScanPage';
import { WaiterCardPage } from './pages/WaiterCardPage';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'AllergyMenu — Every foreign menu, decoded before the first bite.',
  '/profile': 'AllergyMenu — Personal allergy passport',
  '/scan': 'AllergyMenu — Scan a menu',
  '/results': 'AllergyMenu — Menu safety results',
  '/waiter-card': 'AllergyMenu — Table-ready waiter card',
};

function RouteAnnouncer() {
  const location = useLocation();
  const announcement = ROUTE_TITLES[location.pathname] ?? 'AllergyMenu';

  useEffect(() => {
    document.title = announcement;
    window.scrollTo(0, 0);
  }, [announcement]);

  return (
    <div aria-live="polite" className="sr-only">
      {announcement}
    </div>
  );
}

export default function App() {
  return (
    <AllergyProvider>
      <BrowserRouter>
        <RouteAnnouncer />
        <div className="relative min-h-screen flex flex-col overflow-x-clip bg-[var(--bg-page)] text-[var(--text-primary)]">
          {/* Atmospheric architectural backdrop (masked hairline grid + calibrated cobalt/sage light washes) */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
          >
            <div className="bg-editorial-grid absolute inset-0" />
            <div
              className="animate-ambient-drift absolute -top-36 -left-24 h-[34rem] w-[42rem] rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle at center, var(--glow-cobalt), transparent 68%)',
              }}
            />
            <div
              className="animate-ambient-drift-reverse absolute -top-24 -right-20 h-[28rem] w-[36rem] rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle at center, var(--glow-sage), transparent 70%)',
              }}
            />
          </div>

          <div className="relative z-10 flex min-h-screen flex-col">
            <a href="#main-content" className="skip-link">
              Skip to main content
            </a>
            <Navbar />
            <div className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/scan" element={<ScanPage />} />
                <Route path="/results" element={<ResultsPage />} />
                <Route path="/waiter-card" element={<WaiterCardPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </div>
            <Footer />
            <MobileDock />
            <SafetyTestsModal />
          </div>
        </div>
      </BrowserRouter>
    </AllergyProvider>
  );
}
