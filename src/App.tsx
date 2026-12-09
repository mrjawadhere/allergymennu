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
  '/profile': 'AllergyMenu — Personal Allergy Passport',
  '/scan': 'AllergyMenu — Scan a Menu',
  '/results': 'AllergyMenu — Menu Safety Results',
  '/waiter-card': 'AllergyMenu — Table-Ready Waiter Card',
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
        <div className="min-h-screen flex flex-col bg-[#F7F7F8] text-[#09090B] dark:bg-[#0B0B0D] dark:text-[#F4F4F5]">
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
