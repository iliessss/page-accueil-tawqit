// Le formulaire « interventions » est affiché dans l'appli React (src/app/pages/InterventionsPage.tsx).
// Ce script reprend public/interventions/tokens.css + style.css et préfixe chaque règle par
// « .interv » pour que ces styles ne débordent pas sur le reste du site.
//   node tools/scope-interventions-css.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(ROOT, 'public/interventions');
const SCOPE = '.interv';

const split = (sel) => { // découpe sur les virgules hors parenthèses
  const out = []; let depth = 0, cur = '';
  for (const c of sel) {
    if (c === '(') depth++; if (c === ')') depth--;
    if (c === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += c;
  }
  out.push(cur); return out.map((s) => s.trim()).filter(Boolean);
};
const scopeOne = (s) => {
  if (s === 'html') return null;
  if (s === 'body' || s === ':root') return SCOPE;
  if (s.startsWith('.js-ready')) return `.js-ready ${SCOPE}${s.slice('.js-ready'.length)}`;
  if (s.startsWith('*')) return `${SCOPE} ${s}`;
  return `${SCOPE} ${s}`;
};

let out = '/* GÉNÉRÉ par tools/scope-interventions-css.mjs — ne pas modifier à la main. */\n';
for (const file of ['tokens.css', 'style.css']) {
  const root = postcss.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  root.walkRules((rule) => {
    if (rule.parent.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return;
    const sels = split(rule.selector).map(scopeOne).filter(Boolean);
    if (!sels.length) rule.remove(); else rule.selector = sels.join(', ');
  });
  root.walkDecls((d) => { d.value = d.value.replace(/url\((["']?)(img|fonts)\//g, 'url($1/interventions/$2/'); });
  out += `\n/* ---- ${file} ---- */\n` + root.toString() + '\n';
}
fs.writeFileSync(path.join(ROOT, 'src/styles/interventions.generated.css'), out);
console.log('ok', out.length, 'octets');
