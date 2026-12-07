import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../components/LanguageContext';
import { LIVRET_LINKS, type Zone } from './livretLinks';

// Le livret se lit sur le site comme un livre dont on tourne les pages. Aucun PDF n'est proposé.
// Images générées depuis les PDF : public/livret-pages/<version>/NN.webp
const VERSIONS = {
  telephone: { pages: 18, w: 1000, h: 1435 },
  ordinateur: { pages: 24, w: 1500, h: 2129 },
} as const;
type Version = keyof typeof VERSIONS;
type Flip = { to: number; dir: 1 | -1 };

const src = (v: Version, n: number) => `/livret-pages/${v}/${String(n).padStart(2, '0')}.webp`;

/** Zones cliquables d'une page : titres du sommaire, retours au sommaire, liens externes. */
function Zones({ v, n, onGo }: { v: Version; n: number; onGo: (page: number) => void }) {
  const zones: Zone[] = LIVRET_LINKS[v][n] ?? [];
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();
  return (
    <>
      {zones.map((z, i) => {
        const style = { left: `${z.x * 100}%`, top: `${z.y * 100}%`, width: `${z.w * 100}%`, height: `${z.h * 100}%` };
        const cls = 'absolute z-[5] rounded-sm cursor-pointer hover:bg-[#2C2A5A]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2C2A5A]';
        return z.href
          ? <a key={i} href={z.href} style={style} className={cls} onPointerDown={stop} onPointerUp={stop}
              {...(z.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} aria-label={z.href.replace(/^mailto:/, '')} />
          : <button key={i} type="button" style={style} className={cls} onPointerDown={stop} onPointerUp={stop}
              onClick={() => onGo(z.to!)} aria-label={`Page ${z.to}`} />;
      })}
    </>
  );
}

/** Une page (ou rien pour le dos de la couverture), avec l'ombre de la reliure. */
function Sheet({ v, n, side, alt, onGo }: { v: Version; n: number | null; side: 'left' | 'right'; alt: string; onGo?: (page: number) => void }) {
  if (!n) return null;
  return (
    // L'ombre portée est coupée côté reliure : sinon elle déborde sur la page voisine et la bande du milieu scintille.
    <div className="absolute inset-0 bg-[#FBF7F0] shadow-2xl shadow-[#1a1838]/50"
      style={{ clipPath: side === 'left' ? 'inset(-80px 0 -80px -80px)' : 'inset(-80px -80px -80px 0)' }}>
      <img src={src(v, n)} alt={`${alt} ${n}`} draggable={false} decoding="async"
        className="block w-full h-full select-none pointer-events-none" />
      <div className={`absolute inset-y-0 w-[7%] pointer-events-none ${side === 'left' ? 'right-0 bg-gradient-to-l' : 'left-0 bg-gradient-to-r'} from-black/20 to-transparent`} />
      {onGo && <Zones v={v} n={n} onGo={onGo} />}
    </div>
  );
}

function Book({ v, double, en }: { v: Version; double: boolean; en: boolean }) {
  const { pages, w, h } = VERSIONS[v];
  const count = double ? Math.floor(pages / 2) + 1 : pages;
  const [view, setView] = useState(0);
  const [flip, setFlip] = useState<Flip | null>(null);
  const [half, setHalf] = useState<1 | 2>(1);
  const down = useRef<number | null>(null);
  const alt = en ? 'Booklet, page' : 'Livret, page';

  // Pages affichées pour une vue : [gauche, droite] en double page, [page] sinon.
  const at = (i: number): (number | null)[] =>
    double ? [i === 0 ? null : 2 * i, 2 * i + 1 <= pages ? 2 * i + 1 : null] : [i + 1];

  const go = useCallback((dir: 1 | -1) => {
    setFlip((f) => {
      if (f) return f;
      const to = view + dir;
      return to < 0 || to >= count ? null : { to, dir };
    });
  }, [view, count]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  const goTo = (page: number) => {
    const to = Math.min(count - 1, Math.floor(page / 2));
    if (!flip && to !== view) setFlip({ to, dir: to > view ? 1 : -1 });
  };
  const done = () => { if (flip) { setView(flip.to); setFlip(null); setHalf(1); } };
  const cur = at(view);
  const nxt = flip ? at(flip.to) : cur;
  const fwd = flip?.dir === 1;
  const ratio = (double ? 2 * w : w) / h;
  const turn = { duration: 0.75, ease: [0.45, 0.05, 0.25, 1] as const };

  // Glisser du doigt (ou cliquer sur la moitié droite / gauche) pour tourner la page.
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (down.current === null) return;
    const dx = e.clientX - down.current; down.current = null;
    if (dx < -40) return go(1);
    if (dx > 40) return go(-1);
    if (Math.abs(dx) < 8) {
      const r = e.currentTarget.getBoundingClientRect();
      go(e.clientX > r.left + r.width / 2 ? 1 : -1);
    }
  };

  const label = cur.filter(Boolean).join(' – ');
  const btn = 'shrink-0 w-11 h-11 rounded-full inline-flex items-center justify-center border border-white/40 text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors';

  return (
    <div className="mt-4">
      <div className="mx-auto relative cursor-pointer touch-pan-y select-none"
        style={{ width: `min(100%, calc((100vh - ${double ? 215 : 300}px) * ${ratio}))`, minWidth: 'min(100%, 280px)', aspectRatio: `${ratio}`, perspective: 2600 }}
        onPointerDown={(e) => { down.current = e.clientX; }} onPointerUp={onUp} onPointerLeave={() => { down.current = null; }}
        onContextMenu={(e) => e.preventDefault()} role="group" aria-roledescription={en ? 'book' : 'livre'}
        aria-label={`${en ? 'Pages' : 'Pages'} ${label} / ${pages}`}>
        {double ? (
          <>
            {cur[0] && cur[1] && !flip && <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1 bg-[#cfc8ba]" />}
            <div className="absolute inset-y-0 left-0 w-1/2"><Sheet v={v} n={flip && !fwd ? nxt[0] : cur[0]} side="left" alt={alt} onGo={flip ? undefined : goTo} /></div>
            <div className="absolute inset-y-0 right-0 w-1/2"><Sheet v={v} n={flip && fwd ? nxt[1] : cur[1]} side="right" alt={alt} onGo={flip ? undefined : goTo} /></div>
            {flip && (
              // 1er temps : la feuille se lève jusqu'à la tranche ; 2e temps : son verso se pose de l'autre côté.
              <motion.div key={`${view}-${flip.to}-${half}`} className="absolute inset-y-0 w-1/2 z-10"
                style={{ left: (fwd ? half === 1 : half === 2) ? '50%' : 0, transformOrigin: (fwd ? half === 1 : half === 2) ? 'left center' : 'right center' }}
                initial={{ rotateY: half === 1 ? 0 : (fwd ? 90 : -90) }}
                animate={{ rotateY: half === 1 ? (fwd ? -90 : 90) : 0 }}
                transition={{ duration: 0.34, ease: half === 1 ? [0.5, 0, 0.9, 0.6] : [0.1, 0.4, 0.4, 1] }}
                onAnimationComplete={() => (half === 1 ? setHalf(2) : done())}>
                <Sheet v={v} n={half === 1 ? (fwd ? cur[1] : cur[0]) : (fwd ? nxt[0] : nxt[1])}
                  side={(fwd ? half === 1 : half === 2) ? 'right' : 'left'} alt={alt} />
                <motion.div className="absolute inset-0 bg-black pointer-events-none"
                  initial={{ opacity: half === 1 ? 0 : 0.28 }} animate={{ opacity: half === 1 ? 0.28 : 0 }} transition={{ duration: 0.34 }} />
              </motion.div>
            )}
          </>
        ) : null}
      </div>

      <div className="mt-4 flex items-center justify-center gap-5">
        <button type="button" className={btn} onClick={() => go(-1)} disabled={view === 0} aria-label={en ? 'Previous page' : 'Page précédente'}>
          <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
        </button>
        <p className="min-w-[7.5rem] text-center font-['CormorantSC-Regular'] text-lg text-white/85" aria-live="polite">
          {label} <span className="text-white/50">/ {pages}</span>
        </p>
        <button type="button" className={btn} onClick={() => go(1)} disabled={view === count - 1} aria-label={en ? 'Next page' : 'Page suivante'}>
          <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
        </button>
      </div>

      {/* Préchargement des pages voisines, pour que la page tournée soit déjà là. */}
      <div className="hidden" aria-hidden="true">
        {[view - 1, view + 1, view + 2].filter((i) => i >= 0 && i < count).flatMap(at).filter(Boolean)
          .map((n) => <img key={n} src={src(v, n as number)} alt="" />)}
      </div>
    </div>
  );
}

// Version téléphone : chaque « page » du livret est un chapitre en hauteur (plusieurs écrans).
// On le lit en défilant, et on glisse à l'horizontale pour passer au chapitre suivant.
const PHONE_HEIGHTS = [1435, 3790, 3510, 3864, 3665, 8232, 3301, 7056, 4068, 6591, 6450, 7017, 7261, 3657, 3651, 3178, 4148, 3239];

function PhoneReader({ en }: { en: boolean }) {
  const pages = VERSIONS.telephone.pages;
  const [page, setPage] = useState(1);
  const [dir, setDir] = useState<1 | -1>(1);
  const top = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  const goPage = (to: number) => {
    if (to < 1 || to > pages || to === page) return;
    setDir(to > page ? 1 : -1); setPage(to);
    // Revenir en haut du chapitre, sous le bandeau fixe.
    const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 170;
    window.scrollTo({ top: Math.max(0, y) });
  };
  const go = (d: 1 | -1) => goPage(page + d);
  const onUp = (e: React.PointerEvent) => {
    const s0 = start.current; start.current = null;
    if (!s0) return;
    const dx = e.clientX - s0.x, dy = e.clientY - s0.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) go(dx < 0 ? 1 : -1);
  };
  const btn = 'shrink-0 w-11 h-11 rounded-full inline-flex items-center justify-center border border-white/40 text-white disabled:opacity-30';

  return (
    <div className="mt-4" ref={top}>
      <div className="mx-auto max-w-md overflow-hidden touch-pan-y select-none shadow-2xl shadow-[#1a1838]/50"
        onPointerDown={(e) => { start.current = { x: e.clientX, y: e.clientY }; }} onPointerUp={onUp}
        onPointerCancel={() => { start.current = null; }} onContextMenu={(e) => e.preventDefault()}>
        <motion.div key={page} className="relative"
          initial={{ x: dir * 70, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
          <img src={src('telephone', page)} width={1000} height={PHONE_HEIGHTS[page - 1]}
            alt={`${en ? 'Booklet, part' : 'Livret, partie'} ${page}`} draggable={false} decoding="async"
            className="block w-full h-auto bg-[#FBF7F0] pointer-events-none" />
          <Zones v="telephone" n={page} onGo={goPage} />
        </motion.div>
      </div>
      {/* Commandes toujours visibles en bas de l'écran, même au milieu d'un long chapitre. */}
      <div className="sticky bottom-3 z-20 mt-4 mx-auto w-fit flex items-center gap-4 px-3 py-2 rounded-full bg-[#24224C]/90 backdrop-blur border border-white/20 shadow-xl">
        <button type="button" className={btn} onClick={() => go(-1)} disabled={page === 1} aria-label={en ? 'Previous part' : 'Partie précédente'}>
          <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
        </button>
        <p className="min-w-[4.5rem] text-center font-['CormorantSC-Regular'] text-lg text-white/85" aria-live="polite">
          {page} <span className="text-white/50">/ {pages}</span>
        </p>
        <button type="button" className={btn} onClick={() => go(1)} disabled={page === pages} aria-label={en ? 'Next part' : 'Partie suivante'}>
          <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
        </button>
      </div>
      <div className="hidden" aria-hidden="true">
        {page < pages && <img src={src('telephone', page + 1)} alt="" />}
      </div>
    </div>
  );
}

/** Téléphone (ou tablette tenue droite) : écran étroit, ou écran tactile sans souris de moins de 1024 px. */
function isPhone() {
  if (typeof window === 'undefined') return false;
  const touch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  return window.innerWidth < 900 || (touch && Math.min(window.innerWidth, window.innerHeight) < 600);
}

export function LivretPage() {
  const { language } = useLanguage();
  const en = language === 'en';
  // Le site montre directement la version faite pour l'appareil : téléphone ou ordinateur.
  const [phone, setPhone] = useState(isPhone);
  useEffect(() => {
    const onResize = () => setPhone(isPhone());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => { document.title = en ? 'Booklet — Tawqit' : 'Livret : Qu’est-ce que la science du Tawqit ? — Tawqit'; }, [en]);

  return (
    <div className="px-4 sm:px-6 pt-4 pb-12 text-white">
      <div className="max-w-7xl mx-auto flex flex-wrap items-baseline gap-x-5 gap-y-1">
        <Link to="/" className="inline-flex items-center gap-2 font-['CormorantSC-Regular'] text-lg text-[#F9DACA] hover:text-white">
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />{en ? 'Home' : 'Accueil'}
        </Link>
        <h1 className="font-['CormorantSC-Regular'] text-xl sm:text-2xl leading-tight">
          {en ? 'What is the science of Tawqit?' : 'Qu’est-ce que la science du Tawqit ?'}
        </h1>
      </div>
      <div className="max-w-7xl mx-auto">
        {phone ? <PhoneReader en={en} /> : <Book v="ordinateur" double en={en} />}
        <p className="mt-2 text-center font-['adobe-devanagari_844'] text-base text-white/60">
          {phone
            ? (en ? 'Scroll to read, swipe sideways for the next part.' : 'Faites défiler pour lire, glissez sur le côté pour la partie suivante.')
            : (en ? 'Click a page or use the arrow keys to turn the pages.' : 'Cliquez sur une page ou utilisez les flèches du clavier pour tourner les pages.')}
        </p>
      </div>
    </div>
  );
}
