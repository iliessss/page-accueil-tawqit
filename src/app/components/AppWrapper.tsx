import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router';
import { SiteNav } from './SiteNav';
import { PrayerBar } from './PrayerBar';
import { PrayerTimes } from './PrayerTimes';
import { Methods } from './Methods';
import { About } from './About';
import { FAQ } from './FAQ';
import { Footer } from './Footer';
import { LegalPages } from './LegalPages';
import { InterventionBanner } from './InterventionBanner';
import { Articles } from './Articles';
import { Home } from '../pages/Home';
import { ArticlePage } from '../pages/ArticlePage';
import { InterventionsPage } from '../pages/InterventionsPage';
import { MosqueesPage } from '../pages/MosqueesPage';
import { LivretPage } from '../pages/LivretPage';
import { AppBackground, GLASS } from './AppBackground';

interface AppWrapperProps {
  darkMode: boolean;
  setDarkMode: (value: boolean) => void;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  // Avant l'affichage : sinon la nouvelle page apparaît un instant à l'ancienne position (fond du bas, clair).
  React.useLayoutEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }, [pathname]);
  return null;
}

function Page({ children }: { children: React.ReactNode }) {
  return <div className="text-white">{children}</div>;
}

/** Panneau en verre clair, comme sur l'accueil */
function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-4 sm:px-6 pt-10 pb-16">
      <div className={`max-w-6xl mx-auto rounded-[2rem] ${GLASS} shadow-2xl shadow-[#1a1838]/30 overflow-hidden`}>{children}</div>
    </div>
  );
}

function Layout({ darkMode, setDarkMode }: AppWrapperProps) {
  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen relative isolate">
        <AppBackground darkMode={darkMode} />
        <ScrollToTop />
        <div className="sticky top-0 z-50">
          <PrayerBar />
          <SiteNav darkMode={darkMode} setDarkMode={setDarkMode} />
        </div>
        <LegalPages />
        <main><Outlet /></main>
        <Footer darkMode={darkMode} />
      </div>
    </div>
  );
}

export function AppWrapper({ darkMode, setDarkMode }: AppWrapperProps) {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout darkMode={darkMode} setDarkMode={setDarkMode} />}>
          <Route index element={<Home darkMode={darkMode} />} />
          <Route path="horaires" element={<Panel><PrayerTimes /></Panel>} />
          <Route path="articles" element={<Page><Articles darkMode={darkMode} /></Page>} />
          <Route path="articles/:slug" element={<ArticlePage lang="fr" />} />
          <Route path="articles/:slug/en" element={<ArticlePage lang="en" />} />
          <Route path="interventions" element={<InterventionsPage />} />
          <Route path="association" element={<Page><About /><div className="pb-20"><InterventionBanner /></div></Page>} />
          <Route path="mosquees" element={<MosqueesPage darkMode={darkMode} />} />
          <Route path="livret" element={<LivretPage />} />
          <Route path="livret/*" element={<Navigate to="/livret" replace />} />
          <Route path="faq" element={<Page><FAQ /><Methods darkMode={darkMode} /></Page>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
