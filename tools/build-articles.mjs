// Génère les pages statiques des articles dans public/articles/.
// La source de l'article « science des heures de prière » est le dépôt du site
// personnel d'Iliès (Markdown + figures) ; ses node_modules servent au rendu.
//   node tools/build-articles.mjs ~/Projects/ilies-haouche
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const SRC = path.resolve(process.argv[2] || path.join(process.env.HOME, 'Projects/ilies-haouche'));
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public/articles');
const require = createRequire(path.join(SRC, 'package.json'));
const load = async (name) => {
  const m = await import(pathToFileURL(require.resolve(name)).href);
  return m.default ?? m;
};
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const Markdown = await load('react-markdown');
const remarkGfm = await load('remark-gfm');
const remarkMath = await load('remark-math');
const rehypeRaw = await load('rehype-raw');
const rehypeKatex = await load('rehype-katex');

const STORES = {
  ios: 'https://apps.apple.com/fr/app/tawqit/id6758964906',
  android: 'https://play.google.com/store/apps/details?id=com.tawqit.tawqit',
};

// Chaque article est un fragment HTML (corps.<lang>.html) affiché par l'appli React
// (src/app/pages/ArticlePage.tsx) : même barre, même fond et même pied que le reste du site.
const page = ({ lang, title, lede, authors, body }) => `<p class="surtitre">${lang === 'en' ? 'Scientific article' : 'Article scientifique'}</p>
  <h1>${title}</h1>
  ${lede ? `<p class="chapeau">${lede}</p>` : ''}
  <p class="auteurs">${authors}</p>
  <div class="texte">
${body}
  </div>
`;

// ---------- Article 1 : la science des heures de prière ----------
const SLUG = 'science-des-heures-de-priere';
const meta = {
  fr: {
    title: 'Tawqit — la science des heures de prière',
    lede: 'Un article sur le ʿilm al-mīqāt : comment l\'astronomie détermine les heures de prière — et l\'application que j\'ai développée pour l\'implémenter.',
    description: 'Comment l\'astronomie détermine les heures de prière : histoire du ʿilm al-mīqāt, angles du Fajr et de l\'ʿIshāʾ, réfraction, Tamkīn, hautes latitudes.',
  },
  en: null,
};
const images = new Set();
const h = React.createElement;
const shift = (tag) => ({ node, ...props }) => h(tag, props);
const components = {
  h1: shift('h2'), h2: shift('h3'), h3: shift('h4'),
  img: ({ node, ...props }) => {
    const file = path.basename(props.src);
    images.add(file);
    const dark = String(props.className || '').includes('only-dark');
    return h('img', { src: `/articles/${SLUG}/img/${file}`, alt: props.alt, loading: 'lazy', className: dark ? 'only-dark' : 'only-light' });
  },
  table: ({ node, ...props }) => h('div', { className: 'tableau' }, h('table', props)),
  a: ({ node, ...props }) => h('a', { ...props, rel: 'noopener' }),
};
const render = (md) => renderToStaticMarkup(h(Markdown, {
  remarkPlugins: [remarkGfm, remarkMath], rehypePlugins: [rehypeRaw, rehypeKatex], components,
}, md));

meta.en = {
  title: 'Tawqit — the science of prayer times',
  lede: 'An article on ʿilm al-mīqāt: how astronomy determines prayer times — and the app I built to implement it.',
  description: 'How astronomy determines prayer times: the history of ʿilm al-mīqāt, the Fajr and ʿIshāʾ angles, refraction, Tamkīn, high latitudes.',
};

const katexCss = '<link rel="stylesheet" href="/articles/katex/katex.min.css">\n';
for (const lang of ['fr', 'en']) {
  const md = fs.readFileSync(path.join(SRC, `src/content/projects/tawqit.${lang}.md`), 'utf8');
  const dir = path.join(OUT, SLUG);
  fs.mkdirSync(dir, { recursive: true });
  const canonical = `/articles/${SLUG}/${lang === 'fr' ? '' : 'en/'}`;
  fs.writeFileSync(path.join(dir, `corps.${lang}.html`), page({
    lang, ...meta[lang], authors: 'Iliès Haouche', body: render(md), canonical, extraHead: katexCss,
    other: lang === 'fr'
      ? { href: `/articles/${SLUG}/en/`, lang: 'en', label: 'English' }
      : { href: `/articles/${SLUG}/`, lang: 'fr', label: 'Français' },
  }));
}
fs.mkdirSync(path.join(OUT, SLUG, 'img'), { recursive: true });
for (const f of images) fs.copyFileSync(path.join(SRC, 'public/tawqit', f), path.join(OUT, SLUG, 'img', f));

// KaTeX : feuille de style et polices woff2
const katexDist = path.join(path.dirname(require.resolve('katex/package.json')), 'dist');
fs.mkdirSync(path.join(OUT, 'katex/fonts'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'katex/katex.min.css'),
  fs.readFileSync(path.join(katexDist, 'katex.min.css'), 'utf8').replace(/,url\([^)]*\.(woff|ttf)\) format\("(woff|truetype)"\)/g, ''));
for (const f of fs.readdirSync(path.join(katexDist, 'fonts'))) {
  if (f.endsWith('.woff2')) fs.copyFileSync(path.join(katexDist, 'fonts', f), path.join(OUT, 'katex/fonts', f));
}

// ---------- Article 2 : l'angle de dépression solaire ----------
// Texte reconstruit depuis le PDF (tools/articles/*.md), figures dans public/articles/<slug>/img.
const SLUG2 = 'angle-de-depression-solaire';
const md2 = fs.readFileSync(path.join(ROOT, 'tools/articles', `${SLUG2}.md`), 'utf8');
const components2 = { ...components, img: ({ node, ...props }) => h('img', { ...props, loading: 'lazy' }) };
const body2 = renderToStaticMarkup(h(Markdown, { remarkPlugins: [remarkGfm, remarkMath], rehypePlugins: [rehypeRaw, rehypeKatex], components: components2 }, md2));
fs.writeFileSync(path.join(OUT, SLUG2, 'corps.fr.html'), page({
  lang: 'fr', title: 'Les avis religieux et physique de l\'angle de dépression solaire', lede: '',
  description: 'Fajr et ʿIshāʾ : le seuil de 18 degrés des astronomes de l\'Islam, la convention moderne à 15 degrés, et ce que montrent la photométrie et les observatoires.',
  authors: 'Iliès Haouche · Cheikh Ismaïl ar-Roubaysi', body: body2, canonical: `/articles/${SLUG2}/`, other: null, extraHead: katexCss,
}));
console.log('articles générés :', SLUG, [...images].length, 'figures ;', SLUG2);
