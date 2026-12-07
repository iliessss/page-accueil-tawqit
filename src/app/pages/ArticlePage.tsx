import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../components/LanguageContext';
import { GLASS } from '../components/AppBackground';
import '../../styles/article.css';

// Articles disponibles et leurs langues (fragments dans public/articles/<slug>/corps.<lang>.html,
// générés par tools/build-articles.mjs)
export const ARTICLES: Record<string, ('fr' | 'en')[]> = {
  'science-des-heures-de-priere': ['fr', 'en'],
  'angle-de-depression-solaire': ['fr'],
};

export function ArticlePage({ lang }: { lang: 'fr' | 'en' }) {
  const { slug = '' } = useParams();
  const { language, setLanguage } = useLanguage();
  const navigate = useNavigate();
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const langs = ARTICLES[slug];
  const en = lang === 'en';

  // La langue de l'adresse fait foi à l'arrivée ; ensuite le bouton FR/EN de la barre change de version
  const first = useRef(true);
  useEffect(() => {
    if (!langs) return;
    if (first.current) {
      first.current = false;
      if (language !== lang && langs.includes(language as 'fr' | 'en')) setLanguage(lang);
      return;
    }
    if (language !== lang && langs.includes(language as 'fr' | 'en')) {
      navigate(`/articles/${slug}/${language === 'en' ? 'en/' : ''}`, { replace: true });
    }
  }, [language]); // eslint-disable-line react-hooks/exhaustive-deps

  // Feuille de style des formules (KaTeX)
  useEffect(() => {
    if (document.getElementById('katex-css')) return;
    const l = document.createElement('link');
    l.id = 'katex-css'; l.rel = 'stylesheet'; l.href = '/articles/katex/katex.min.css';
    document.head.appendChild(l);
  }, []);

  useEffect(() => {
    if (!langs?.includes(lang)) return;
    const ctrl = new AbortController();
    setHtml(null); setError(false);
    fetch(`/articles/${slug}/corps.${lang}.html`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((t) => (t.trimStart().toLowerCase().startsWith('<!doctype') ? Promise.reject() : setHtml(t)))
      .catch((e) => e?.name !== 'AbortError' && setError(true));
    return () => ctrl.abort();
  }, [slug, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  // Titre de l'onglet + apparition des blocs au défilement (dans les deux sens)
  useEffect(() => {
    const root = ref.current;
    if (!html || !root) return;
    const prev = document.title;
    const h1 = root.querySelector('h1');
    if (h1?.textContent) document.title = `${h1.textContent} — Tawqit`;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('visible', e.isIntersecting)),
      { threshold: 0.12 },
    );
    root.querySelectorAll('.texte > h2, .texte > h3, .texte img, .texte figure, .texte .tableau, .texte blockquote, .texte .katex-display')
      .forEach((el) => { el.classList.add('apparait'); io.observe(el); });
    return () => { io.disconnect(); document.title = prev; };
  }, [html]);

  if (!langs) return <Navigate to="/articles" replace />;
  if (!langs.includes(lang)) return <Navigate to={`/articles/${slug}/`} replace />;

  const back = en ? 'All articles' : 'Tous les articles';
  return (
    <div className="px-3 sm:px-6 pt-8 lg:pt-10 pb-20 text-white">
      <motion.article
        initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className={`max-w-[900px] mx-auto rounded-[1.5rem] sm:rounded-[2rem] ${GLASS} bg-[#2C2A5A]/40 dark:bg-[#161530]/50 shadow-2xl shadow-[#1a1838]/30 p-6 sm:p-10 lg:p-16`}
      >
        <Link to="/articles" className="inline-flex items-center gap-2 mb-6 font-['CormorantSC-Medium'] text-[#F9DACA] hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" /> {back}
        </Link>
        {error && <p className="font-['adobe-devanagari_844'] text-lg text-white/80">{en ? 'This article could not be loaded.' : "Impossible de charger l'article."}</p>}
        {!html && !error && <p className="font-['adobe-devanagari_844'] text-lg text-white/60">{en ? 'Loading…' : 'Chargement…'}</p>}
        {html && <div ref={ref} className="article" dangerouslySetInnerHTML={{ __html: html }} />}
      </motion.article>

      {/* Flèche retour flottante, toujours visible pendant la lecture */}
      <Link to="/articles" aria-label={back} title={back}
        className={`fixed left-3.5 bottom-3.5 sm:left-6 sm:bottom-6 z-40 w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full flex items-center justify-center text-white ${GLASS} bg-[#2C2A5A]/55 hover:border-[#F9DACA] shadow-xl shadow-[#1a1838]/35 transition-transform hover:-translate-x-1`}>
        <ArrowLeft className="w-5 h-5" />
      </Link>
    </div>
  );
}
