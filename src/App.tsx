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
  '/': 'AllergyMenu — Home',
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
        <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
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
      </BrowserRouter>
    </AllergyProvider>
  );
}
