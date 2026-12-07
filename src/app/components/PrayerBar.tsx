import React, { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { MapPin, LocateFixed, Loader2 } from 'lucide-react';
import { useLanguage } from './LanguageContext';
import type { TranslationKey } from '../translations';
import { CityHit, PrayerDay, fetchPrayerDay, nearestCity } from '../lib/prayerApi';
import { CITY_EVENT, STORAGE_KEY, loadSavedCity, saveCity, secondsOfDayIn, toSeconds } from './PrayerTimes';

const ASKED_KEY = 'tawqit.geoAsked';

const PRAYERS: { key: keyof PrayerDay['times']; label: TranslationKey }[] = [
  { key: 'fajr', label: 'ptFajr' },
  { key: 'dhuhr', label: 'ptDhuhr' },
  { key: 'asr', label: 'ptAsr' },
  { key: 'maghrib', label: 'ptMaghrib' },
  { key: 'isha', label: 'ptIsha' },
];

/** Bandeau du haut : horaires du jour pour la ville où se trouve le visiteur. */
export function PrayerBar() {
  const { t, language } = useLanguage();
  const en = language === 'en';
  const [city, setCity] = useState<CityHit>(loadSavedCity);
  const [day, setDay] = useState<PrayerDay | null>(null);
  const [now, setNow] = useState(() => secondsOfDayIn(city.timezone));
  const [locating, setLocating] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const locate = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const c = await nearestCity(pos.coords.latitude, pos.coords.longitude);
          if (c) saveCity(c);
        } catch {
          // on garde la ville affichée
        } finally {
          setLocating(false);
        }
      },
      () => setLocating(false),
      { timeout: 10000, maximumAge: 600000 },
    );
  };

  // Première visite : on demande la position une seule fois
  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) || localStorage.getItem(ASKED_KEY)) return;
      localStorage.setItem(ASKED_KEY, '1');
    } catch {
      return;
    }
    locate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onCity = (e: Event) => setCity((e as CustomEvent<CityHit>).detail);
    window.addEventListener(CITY_EVENT, onCity);
    return () => window.removeEventListener(CITY_EVENT, onCity);
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchPrayerDay(city, ctrl.signal).then(setDay).catch(() => {});
    return () => ctrl.abort();
  }, [city, reloadKey]);

  useEffect(() => {
    let prev = -1;
    const tick = () => {
      const s = secondsOfDayIn(city.timezone);
      if (s < prev) setReloadKey((k) => k + 1);
      prev = s;
      setNow(s);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [city.timezone]);

  // Prochaine prière (après l'Icha : le Fajr du lendemain, à l'heure d'aujourd'hui)
  const secs = PRAYERS.map((p) => toSeconds(day?.times[p.key] ?? null));
  let next = secs.findIndex((s) => s !== null && s > now);
  let remaining: number | null = null;
  if (day) {
    if (next === -1) {
      next = 0;
      remaining = secs[0] !== null ? secs[0] + 86400 - now : null;
    } else {
      remaining = (secs[next] as number) - now;
    }
  }
  const mins = remaining !== null ? Math.ceil(remaining / 60) : null;
  const delay = mins === null ? '' : mins >= 60
    ? `${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, '0')}`
    : `${mins} min`;

  return (
    <div className="relative z-40 bg-[#24224C] border-b border-white/10 text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 lg:py-0 lg:h-11 flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-6 gap-y-1.5">
        <div className="flex items-center gap-1 min-w-0">
          <Link to="/horaires" title={en ? 'Change city' : 'Changer de ville'}
            className="flex items-center gap-1.5 min-w-0 font-['CormorantSC-Bold'] tracking-[0.18em] text-xs uppercase text-white/75 hover:text-white transition-colors">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-[#F9DACA]" strokeWidth={1.75} />
            <span className="truncate">{city.name}</span>
          </Link>
          <button onClick={locate} disabled={locating} aria-label={en ? 'Use my location' : 'Utiliser ma position'} title={en ? 'Use my location' : 'Utiliser ma position'}
            className="p-1.5 rounded-full text-white/55 hover:text-white hover:bg-white/10 transition-colors">
            {locating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LocateFixed className="w-3.5 h-3.5" strokeWidth={1.75} />}
          </button>
        </div>

        <p className="lg:order-3 font-['adobe-devanagari_844'] italic text-base text-white/70 whitespace-nowrap">
          {day && remaining !== null && (en
            ? `${t(PRAYERS[next].label)} in ${delay}`
            : `${t(PRAYERS[next].label)} dans ${delay}`)}
        </p>

        <ul className="lg:order-2 w-full lg:w-auto grid grid-cols-5 lg:flex lg:items-center lg:gap-9">
          {PRAYERS.map((p, i) => {
            const on = day !== null && i === next;
            return (
              <li key={p.key} className="flex flex-col lg:flex-row items-center lg:items-baseline gap-0 lg:gap-2.5">
                <span className={`font-['CormorantSC-Bold'] tracking-[0.16em] text-[10px] lg:text-[11px] uppercase ${on ? 'text-[#F9DACA]' : 'text-white/55'}`}>
                  {on && <span className="hidden lg:inline mr-1.5">•</span>}{t(p.label)}
                </span>
                <span className={`font-['CormorantSC-Bold'] text-base lg:text-lg tabular-nums ${on ? 'text-[#F9DACA]' : 'text-white'}`}>
                  {day?.times[p.key] ?? '--:--'}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
