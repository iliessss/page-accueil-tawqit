import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../components/LanguageContext';
import { GLASS } from '../components/AppBackground';

export const MOSQUEES_URL = 'https://mosquees.tawqit.org';

// Captures fournies par l'appli : src/assets/app/web/mosquees-*.webp
const shots = import.meta.glob('../../assets/app/web/mosquees-*.webp', { eager: true, import: 'default' }) as Record<string, string>;
const shot = (name: string) => shots[`../../assets/app/web/${name}.webp`];

const reveal = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: false, amount: 'some', margin: '0px 0px -80px 0px' },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
} as const;

/** Capture du site dans une fenêtre de navigateur en verre */
function SiteShot({ src, alt, caption }: { src?: string; alt: string; caption: string }) {
  if (!src) return null;
  return (
    <motion.figure {...reveal} whileHover={{ y: -6 }}>
      <div className={`rounded-2xl ${GLASS} p-2 shadow-2xl shadow-[#1a1838]/35`}>
        <div className="flex gap-1.5 px-2 pt-1 pb-2">
          {[0, 1, 2].map((i) => <span key={i} className="w-2.5 h-2.5 rounded-full bg-white/35" />)}
        </div>
        <img src={src} alt={alt} loading="lazy" className="block w-full h-auto rounded-xl" />
      </div>
      <figcaption className="mt-4 text-center font-['adobe-devanagari_844'] text-lg text-white/80">{caption}</figcaption>
    </motion.figure>
  );
}

export function MosqueesPage({ darkMode }: { darkMode: boolean }) {
  const { language } = useLanguage();
  const en = language === 'en';
  const phone = shot(`mosquees-${en ? 'en' : 'fr'}-${darkMode ? 'dark' : 'light'}`)
    ?? shot(`mosquees-fr-${darkMode ? 'dark' : 'light'}`) ?? shot('mosquees-fr-light');

  const cta = (
    <a href={MOSQUEES_URL} target="_blank" rel="noopener noreferrer"
      className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#F9DACA] hover:bg-[#EFCDBB] text-[#2C2A5A] font-['CormorantSC-Bold'] text-lg leading-tight transition-colors">
      {en ? 'Open Tawqit Mosquées' : 'Accéder à Tawqit Mosquées'}
      <ArrowUpRight className="w-5 h-5" strokeWidth={1.75} />
    </a>
  );

  const fideles = en ? [
    'Find a mosque registered on Tawqit Mosquées and follow it, without an account.',
    'Its prayer times and the iqama time of each prayer, with a countdown.',
    'The Jumu’ah time.',
    'The mosque’s announcements and posts: classes, events, attached images and PDFs.',
    'A reminder before Jumu’ah and a notification when the mosque posts.',
  ] : [
    'Cherchez une mosquée inscrite sur Tawqit Mosquées et suivez-la, sans compte.',
    "Ses horaires et l'heure d'iqama de chaque prière, avec le décompte.",
    "L'heure de la Joumoua.",
    'Les annonces et publications de la mosquée : cours, événements, images et PDF joints.',
    'Un rappel avant la Joumoua et une notification quand la mosquée publie.',
  ];
  const responsables = en ? [
    'Free registration in three steps; each mosque is checked before it appears in the app.',
    'A TV display for the prayer hall: clock, today’s times, iqamas, Jumu’ah, scrolling announcements.',
    'A dashboard to post announcements, set the iqamas and the Jumu’ah.',
    'Everything you post reaches the worshippers who follow your mosque, with a notification.',
  ] : [
    "Inscription gratuite en trois étapes ; chaque mosquée est vérifiée avant d'apparaître dans l'application.",
    'Un écran TV pour la salle de prière : horloge, horaires du jour, iqamas, Joumoua, annonces défilantes.',
    'Un tableau de bord pour publier vos annonces, régler les iqamas et la Joumoua.',
    "Tout ce que vous publiez arrive chez les fidèles qui suivent votre mosquée, avec une notification.",
  ];
  const List = ({ title, items }: { title: string; items: string[] }) => (
    <motion.div {...reveal} className={`rounded-3xl ${GLASS} p-8 shadow-xl shadow-[#1a1838]/20`}>
      <h2 className="font-['CormorantSC-Bold'] text-2xl text-[#F9DACA]">{title}</h2>
      <ul className="mt-5 space-y-3 font-['adobe-devanagari_844'] text-lg text-white/85 leading-relaxed">
        {items.map((it) => (
          <li key={it} className="flex gap-3"><span className="mt-[0.6em] w-1.5 h-1.5 shrink-0 rounded-full bg-[#F9DACA]" />{it}</li>
        ))}
      </ul>
    </motion.div>
  );

  return (
    <div className="text-white">
      {/* EN-TÊTE */}
      <section className="max-w-6xl mx-auto px-6 pt-12 lg:pt-16 pb-14 lg:pb-20 grid lg:grid-cols-[1.15fr_1fr] gap-14 items-center">
        <div>
          <motion.p {...reveal} className="font-['CormorantSC-Bold'] tracking-[0.2em] text-sm text-[#F9DACA]">
            {en ? 'FOR MOSQUES AND WORSHIPPERS' : 'POUR LES MOSQUÉES ET LEURS FIDÈLES'}
          </motion.p>
          <motion.h1 {...reveal} className="mt-4 font-['CormorantSC-Regular'] text-5xl sm:text-6xl leading-[1.05] tracking-wide drop-shadow-[0_2px_12px_rgba(20,18,50,0.35)]">
            {en ? 'Your mosque, in Tawqit.' : 'Votre mosquée, dans Tawqit.'}
          </motion.h1>
          <motion.p {...reveal} transition={{ ...reveal.transition, delay: 0.12 }}
            className="mt-6 font-['adobe-devanagari_844'] text-xl lg:text-2xl text-white/85 leading-relaxed max-w-xl">
            {en
              ? 'In the app, the Mosques tab shows the times, iqamas and announcements of the mosque you follow. Mosques manage them from the Tawqit Mosquées site.'
              : "Dans l'application, l'onglet Mosquées affiche les horaires, les iqamas et les annonces de la mosquée que vous suivez. Les mosquées les gèrent depuis le site Tawqit Mosquées."}
          </motion.p>
          <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.24 }} className="mt-10">{cta}</motion.div>
        </div>
        {phone && (
          <div className="flex justify-center lg:justify-end">
            <motion.div
              initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: [0, -10, 0] }}
              transition={{ opacity: { duration: 0.9 }, y: { duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.9 } }}
              className="p-[7px] rounded-[3rem] bg-gradient-to-br from-white/45 via-white/15 to-white/30 backdrop-blur-xl border border-white/40 shadow-2xl shadow-[#1a1838]/40">
              <img src={phone} alt={en ? 'Mosques tab of the Tawqit app' : "Onglet Mosquées de l'application Tawqit"}
                className="block w-[226px] sm:w-[286px] rounded-[2.5rem]" />
            </motion.div>
          </div>
        )}
      </section>

      <section className="px-4 sm:px-6 pb-16 lg:pb-24">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-5">
          <List title={en ? 'For worshippers, in the app' : "Pour les fidèles, dans l'application"} items={fideles} />
          <List title={en ? 'For mosque managers' : 'Pour les responsables de mosquée'} items={responsables} />
        </div>
      </section>

      {/* LE SITE TAWQIT MOSQUÉES */}
      <section className="px-4 sm:px-6 pb-20 lg:pb-28">
        <div className="max-w-6xl mx-auto">
          <motion.h2 {...reveal} className="text-center font-['CormorantSC-Regular'] text-4xl lg:text-5xl">
            {en ? 'The Tawqit Mosquées site' : 'Le site Tawqit Mosquées'}
          </motion.h2>
          <div className="mt-12 max-w-4xl mx-auto">
            <SiteShot src={shot('mosquees-site-tv')} alt={en ? 'TV display' : 'Écran TV'}
              caption={en ? 'The TV display, for the prayer hall' : "L'écran TV, pour la salle de prière"} />
          </div>
          <div className="mt-12 grid md:grid-cols-2 gap-8">
            <SiteShot src={shot('mosquees-site-accueil')} alt={en ? 'Home of Tawqit Mosquées' : 'Accueil de Tawqit Mosquées'}
              caption={en ? 'The mosque space' : "L'espace mosquée"} />
            <SiteShot src={shot('mosquees-site-inscription')} alt={en ? 'Registration' : 'Inscription'}
              caption={en ? 'Registration, in three steps' : "L'inscription, en trois étapes"} />
          </div>
          <motion.div {...reveal} className="mt-14 flex justify-center">{cta}</motion.div>
        </div>
      </section>
    </div>
  );
}
