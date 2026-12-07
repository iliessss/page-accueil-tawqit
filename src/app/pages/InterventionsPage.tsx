import React, { useEffect, useState } from 'react';
import '../../styles/interventions.generated.css';
import '../../styles/interventions.css';

/** Formulaire « Inviter Cheikh Ismaïl » : le contenu (public/interventions/corps.html) et son
 *  script (public/interventions/app.js) sont ceux d'origine, affichés dans l'appli pour avoir
 *  la même barre, le même fond et le même pied que le reste du site. */
export function InterventionsPage() {
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch('/interventions/corps.html', { signal: ctrl.signal })
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((t) => (t.trimStart().toLowerCase().startsWith('<!doctype') ? Promise.reject() : setHtml(t)))
      .catch((e) => e?.name !== 'AbortError' && setError(true));
    return () => ctrl.abort();
  }, []);

  // Titre, « noindex » (comme la page d'origine) et script du formulaire une fois le contenu en place
  useEffect(() => {
    if (!html) return;
    const prev = document.title;
    document.title = 'Demander une intervention — Tawqit';
    const meta = document.createElement('meta');
    meta.name = 'robots'; meta.content = 'noindex';
    document.head.appendChild(meta);
    // Module rechargé à chaque visite : ses variables restent locales et il se rebranche sur le nouveau formulaire
    const s = document.createElement('script');
    s.type = 'module';
    s.src = `/interventions/app.js?v=${Date.now()}`;
    document.body.appendChild(s);
    return () => { s.remove(); meta.remove(); document.title = prev; };
  }, [html]);

  return (
    <div className="interv min-h-screen">
      {error && <p className="text-center text-white/80 py-24 font-['adobe-devanagari_844'] text-lg">Impossible de charger le formulaire. Écrivez-nous à contact@tawqit.org.</p>}
      {html && <div className="page__colonne" dangerouslySetInnerHTML={{ __html: html }} />}
    </div>
  );
}
