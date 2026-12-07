import React from 'react';
import { NavLink, Link } from 'react-router';
import { Menu, X, Heart, Moon, Sun } from 'lucide-react';
import { BrandLockup } from './BrandLockup';
import { useLanguage } from './LanguageContext';

const DONATE_URL = 'https://donorbox.org/tawqit';

export function SiteNav({ darkMode, setDarkMode }: { darkMode: boolean; setDarkMode: (v: boolean) => void }) {
  const [open, setOpen] = React.useState(false);
  const { language, setLanguage, t } = useLanguage();

  const links = [
    { to: '/horaires', label: t('prayerTimesNav') },
    { to: '/articles', label: t('articlesNavShort') },
    { to: '/association', label: language === 'en' ? 'Association' : 'Association' },
    { to: '/faq', label: t('faq') },
    { to: '/mosquees', label: language === 'en' ? 'Mosques' : 'Mosquées' },
  ];
  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `font-['CormorantSC-Medium'] text-base transition-colors ${isActive ? 'text-white' : 'text-white/65 hover:text-white'}`;
  const iconBtn = 'p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors';

  return (
    <nav className="sticky top-0 z-50 bg-[#2C2A5A]/95 backdrop-blur border-b border-white/10">
      <div className="max-w-6xl mx-auto px-6 h-18 py-3 flex items-center justify-between gap-6">
        <Link to="/" onClick={() => setOpen(false)}><BrandLockup size="md" theme={darkMode ? 'dark' : 'light'} /></Link>

        <div className="hidden lg:flex items-center gap-8">
          {links.map((l) => <NavLink key={l.to} to={l.to} className={linkCls}>{l.label}</NavLink>)}
        </div>

        <div className="flex items-center gap-1">
          <button onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')} className={`${iconBtn} font-['CormorantSC-Bold'] text-sm w-9`} aria-label="Language">
            {language === 'fr' ? 'EN' : 'FR'}
          </button>
          <button onClick={() => setDarkMode(!darkMode)} className={iconBtn} aria-label="Dark mode">
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <a href={DONATE_URL} target="_blank" rel="noopener noreferrer"
            className="hidden sm:inline-flex ml-2 items-center gap-2 px-5 py-2 rounded-full bg-[#F9DACA] hover:bg-[#EFCDBB] text-[#2C2A5A] font-['CormorantSC-Bold'] text-sm transition-colors">
            <Heart className="w-4 h-4" /> {t('donate')}
          </a>
          <button onClick={() => setOpen(!open)} className={`${iconBtn} lg:hidden ml-1`} aria-label="Menu">
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-white/10 px-6 py-4 flex flex-col gap-4">
          {links.map((l) => <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)} className={linkCls}>{l.label}</NavLink>)}
          <a href={DONATE_URL} target="_blank" rel="noopener noreferrer" className="sm:hidden self-start inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#F9DACA] text-[#2C2A5A] font-['CormorantSC-Bold'] text-sm">
            <Heart className="w-4 h-4" /> {t('donate')}
          </a>
        </div>
      )}
    </nav>
  );
}
