import React from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import bgLight from '../../assets/app/web/bg-light.jpeg';
import bgDark from '../../assets/app/web/bg-dark.jpeg';

/** Fond de l'appli, fixe derrière toutes les pages : en descendant, on passe
 *  du violet de la nuit au crème de l'aube, comme sur l'écran de l'appli. */
export function AppBackground({ darkMode }: { darkMode: boolean }) {
  const { scrollYProgress } = useScroll();
  // Page sans défilement (contenu pas encore chargé, page courte) : la progression vaut 1 par
  // convention, ce qui montrerait le bas clair du fond pendant un instant. On reste alors en haut.
  const y = useTransform(() => {
    const p = scrollYProgress.get();
    const range = document.documentElement.scrollHeight - window.innerHeight;
    return range > 4 ? `${-150 * p}vh` : '0vh';
  });
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[#2C2A5A]" aria-hidden>
      <motion.img src={darkMode ? bgDark : bgLight} alt="" style={{ y }}
        className="w-full h-[250vh] max-w-none object-cover" />
      <div className={darkMode ? 'absolute inset-0 bg-black/35' : 'absolute inset-0 bg-black/[0.08]'} />
    </div>
  );
}

export const GLASS = 'bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-xl border border-white/25';
