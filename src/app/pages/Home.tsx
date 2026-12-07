import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Link } from 'react-router';
import { BookOpen, Building2, Users, ArrowRight, Clock, SlidersHorizontal, Bell } from 'lucide-react';
import { useLanguage } from '../components/LanguageContext';
import lightShot from '../../assets/app/web/home-fr-light.webp';
import lightShotEn from '../../assets/app/web/home-en-light.webp';
import darkShot from '../../assets/app/web/home-fr-dark.webp';
import darkShotEn from '../../assets/app/web/home-en-dark.webp';
import livretCover from '../../assets/livret-couverture.webp';

const IOS = 'https://apps.apple.com/fr/app/tawqit/id6758964906';
// Le livret se lit sur le site (pas de PDF à télécharger) : voir LivretPage.
const ANDROID = 'https://play.google.com/store/apps/details?id=com.tawqit.tawqit';

export function StoreButtons({ className = '' }: { className?: string }) {
  const { t } = useLanguage();
  return (
    <div className={`flex flex-col sm:flex-row gap-3 ${className}`}>
      <a href={IOS} target="_blank" rel="noopener noreferrer"
        className="px-7 py-3.5 rounded-full bg-[#F9DACA] hover:bg-[#EFCDBB] text-[#2C2A5A] font-['CormorantSC-Bold'] text-lg leading-tight text-center transition-colors">
        {t('downloadIOS')}
      </a>
      <a href={ANDROID} target="_blank" rel="noopener noreferrer"
        className="px-7 py-3.5 rounded-full border border-white/40 hover:bg-white/10 text-white font-['CormorantSC-Bold'] text-lg leading-tight text-center transition-colors">
        {t('downloadAndroid')}
      </a>
    </div>
  );
}

export function Home({ darkMode }: { darkMode: boolean }) {
  const { language, t } = useLanguage();
  const en = language === 'en';
  const shot = darkMode ? (en ? darkShotEn : darkShot) : (en ? lightShotEn : lightShot);

  // Parallaxe du téléphone dans l'en-tête
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroP } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const phoneY = useTransform(heroP, [0, 1], [0, 80]);

  const reveal = {
    initial: { opacity: 0, y: 32 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: false, amount: 'some', margin: '0px 0px -80px 0px' },
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  } as const;

  const points = [
    { icon: Clock, title: en ? 'Precise to the second' : 'Précis à la seconde',
      text: en ? 'Altitude, temperature and pressure are taken into account.' : "L'altitude, la température et la pression sont prises en compte." },
    { icon: SlidersHorizontal, title: en ? 'Your method' : 'Votre méthode',
      text: en ? 'Fajr and Isha angles, Asr, polar days: everything is adjustable.' : "Angles du Fajr et de l'Icha, Asr, jours polaires : tout se règle." },
    { icon: Bell, title: en ? 'Free, no ads' : 'Gratuit, sans publicité',
      text: en ? 'No account, no personal data collected.' : 'Aucun compte, aucune donnée personnelle collectée.' },
  ];

  const cards = [
    { to: '/articles', icon: BookOpen, title: t('articlesNav'),
      text: en ? 'How prayer times are calculated, explained simply.' : 'Comment on calcule les heures de prière, expliqué simplement.' },
    { to: '/association', icon: Users, title: t('about'),
      text: en ? 'LOGARITHMES, the non-profit behind Tawqit, and its talks.' : "LOGARITHMES, l'association derrière Tawqit, et ses interventions." },
    { to: '/mosquees', icon: Building2, title: t('mosqueesBannerTitle'),
      text: t('mosqueesBannerText') },
  ];

  return (
    <div className="relative isolate">
      {/* HERO */}
      <section ref={heroRef} className="text-white">
        <div className="max-w-6xl mx-auto px-6 pt-12 lg:pt-16 pb-14 lg:pb-20 grid lg:grid-cols-[1.15fr_1fr] gap-14 items-center">
          <div>
            <motion.h1 initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: 0.5 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="font-['CormorantSC-Regular'] text-5xl sm:text-6xl lg:text-7xl leading-[1.05] tracking-wide drop-shadow-[0_2px_12px_rgba(20,18,50,0.35)]">
              {en ? 'Prayer times, clear and reliable.' : 'Les horaires de prière, clairs et fiables.'}
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: 0.5 }} transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 font-['adobe-devanagari_844'] text-xl lg:text-2xl text-white/85 leading-relaxed max-w-xl">
              {en
                ? 'A calm display, a countdown to the next prayer, and calculations that follow the science.'
                : 'Un affichage sobre, le compte à rebours avant la prochaine prière, et des calculs qui suivent la science.'}
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: 0.5 }} transition={{ duration: 0.8, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}>
              <StoreButtons className="mt-10" />
            </motion.div>
          </div>
          <motion.div style={{ y: phoneY }} className="flex justify-center lg:justify-end">
            <motion.div
              initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: [0, -10, 0] }}
              transition={{ opacity: { duration: 0.9 }, y: { duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.9 } }}
              className="p-[7px] rounded-[3rem] bg-gradient-to-br from-white/45 via-white/15 to-white/30 backdrop-blur-xl border border-white/40 shadow-2xl shadow-[#1a1838]/40">
              <img src={shot} alt={en ? 'Tawqit app screen' : "Écran de l'application Tawqit"}
                className="block w-[226px] sm:w-[286px] rounded-[2.5rem]" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* LIVRET */}
      <section className="px-4 sm:px-6 ">
        <motion.div {...reveal} className="max-w-6xl mx-auto rounded-[2rem] bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-xl border border-white/25 shadow-2xl shadow-[#1a1838]/30 text-white p-8 sm:p-10 lg:p-14 grid md:grid-cols-[auto_1fr] gap-10 lg:gap-16 items-center">
          <Link to="/livret" className="block mx-auto w-[200px] sm:w-[240px]">
            <motion.div whileHover={{ y: -6, rotate: -1 }} className="rounded-xl overflow-hidden border border-white/30 shadow-2xl shadow-[#1a1838]/50">
              <img src={livretCover} alt={en ? 'Cover of the booklet “Qu’est-ce que la science du Tawqit ?”' : 'Couverture du livret « Qu’est-ce que la science du Tawqit ? »'}
              width={640} height={919} loading="lazy" className="block w-full h-auto" />
            </motion.div>
          </Link>
          <div>
            <p className="font-['CormorantSC-Bold'] tracking-[0.2em] text-sm text-[#F9DACA]">
              {en ? 'FREE BOOKLET · IN FRENCH' : 'LIVRET GRATUIT'}
            </p>
            <h2 className="mt-3 font-['CormorantSC-Regular'] text-4xl lg:text-5xl leading-tight">
              {en ? 'What is the science of Tawqit?' : 'Qu’est-ce que la science du Tawqit ?'}
            </h2>
            <p className="mt-4 font-['adobe-devanagari_844'] text-xl text-white/85 leading-relaxed max-w-xl">
              {en
                ? '12°, 15° and 18°/17° explained simply: where prayer times come from, by Cheikh Ismaïl ar-Roubaysi. Read it right here, like a book, in a layout made for your screen.'
                : 'Le 12°, le 15° et le 18°/17° expliqués simplement : d’où viennent nos horaires de prière, par Cheikh Ismaïl ar-Roubaysi. À lire directement sur le site, comme un livre, dans la mise en page adaptée à votre écran.'}
            </p>
            <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap gap-3">
              <Link to="/livret"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#F9DACA] hover:bg-[#EFCDBB] text-[#2C2A5A] font-['CormorantSC-Bold'] text-lg leading-tight transition-colors">
                <BookOpen className="w-5 h-5" strokeWidth={1.75} />
                {en ? 'Read the booklet' : 'Lire le livret'}
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 3 POINTS : tuiles crème, comme les cases d'horaires de l'appli */}
      <section className="px-4 sm:px-6 py-16 lg:py-24">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-5">
          {points.map(({ icon: Icon, title, text }, i) => (
            <motion.div key={title} {...reveal} transition={{ ...reveal.transition, delay: i * 0.1 }}
              whileHover={{ y: -6 }}
              className="rounded-3xl bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-xl border border-white/25 text-white p-8 shadow-xl shadow-[#1a1838]/15">
              <Icon className="w-7 h-7 text-[#F9DACA]" strokeWidth={1.5} />
              <h2 className="mt-5 font-['CormorantSC-Bold'] text-2xl">{title}</h2>
              <p className="mt-2 font-['adobe-devanagari_844'] text-lg text-white/80 leading-relaxed">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* INVITER CHEIKH ISMAÏL */}
      <section className="px-4 sm:px-6 pb-16 lg:pb-24">
        <motion.div {...reveal} className="max-w-6xl mx-auto rounded-[2rem] bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-xl border border-white/25 shadow-2xl shadow-[#1a1838]/30 text-white p-8 sm:p-10 lg:p-14 flex flex-col lg:flex-row lg:items-center gap-8 lg:gap-14">
          <div className="flex-1">
            <p className="font-['CormorantSC-Bold'] tracking-[0.2em] text-sm text-[#F9DACA] uppercase">{t('interventionBannerKicker')}</p>
            <h2 className="mt-3 font-['CormorantSC-Regular'] text-4xl lg:text-5xl leading-tight">{t('interventionCta')}</h2>
            <p className="mt-4 font-['adobe-devanagari_844'] text-xl text-white/85 leading-relaxed max-w-2xl">{t('interventionBannerText')}</p>
          </div>
          <Link to="/interventions"
            className="shrink-0 inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#F9DACA] hover:bg-[#EFCDBB] text-[#2C2A5A] font-['CormorantSC-Bold'] text-lg leading-tight transition-colors">
            <Users className="w-5 h-5" strokeWidth={1.75} />
            {t('interventionLink')}
            <ArrowRight className="w-5 h-5" strokeWidth={1.75} />
          </Link>
        </motion.div>
      </section>

      {/* LIENS */}
      <section className="px-4 sm:px-6 pb-20 lg:pb-28">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-5">
          {cards.map((c, i) => {
            const inner = (
              <>
                <c.icon className="w-6 h-6 text-[#F9DACA]" strokeWidth={1.5} />
                <h2 className="mt-5 font-['CormorantSC-Bold'] text-2xl">{c.title}</h2>
                <p className="mt-2 font-['adobe-devanagari_844'] text-lg text-white/75 leading-relaxed">{c.text}</p>
                <span className="mt-auto pt-6"><ArrowRight className="w-6 h-6 text-[#F9DACA] group-hover:translate-x-1.5 transition-transform" strokeWidth={1.5} /></span>
              </>
            );
            const cls = 'group h-full flex flex-col rounded-3xl bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-xl border border-white/25 hover:border-[#F9DACA]/70 text-white p-8 shadow-xl shadow-[#1a1838]/25 transition-shadow';
            return (
              <motion.div key={c.title} {...reveal} transition={{ ...reveal.transition, delay: i * 0.1 }} whileHover={{ y: -6 }}>
                {c.to
                  ? <Link to={c.to} className={cls}>{inner}</Link>
                  : <a href={c.href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>}
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
