// Junta dados/{pt,en,es}.json em raio-x/textos.js (a página abre sem servidor). Uso: node montar.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const le = l => JSON.parse(readFileSync(new URL(`dados/${l}.json`, import.meta.url), 'utf8'));
const forma = v => Array.isArray(v) ? v.map(forma) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'id' ? x : forma(x)])) : typeof v === 'string' ? (['', 'lei', 'corpo', 'confianca'].includes(v) ? v : 'texto ' + (v.match(/\{\w+\}/g) || []).sort().join()) : v;
const t = Object.fromEntries(['pt', 'en', 'es'].map(l => [l, le(l)]));
for (const l of ['en', 'es']) if (JSON.stringify(forma(t[l])) !== JSON.stringify(forma(t.pt))) { console.error(`dados/${l}.json não tem a mesma forma do pt.json`); process.exit(1); }
writeFileSync(new URL('raio-x/textos.js', import.meta.url), '// Gerado por montar.mjs a partir de dados/. Não edite aqui.\nwindow.TEXTOS = ' + JSON.stringify(t) + ';\n');
console.log('raio-x/textos.js pronto');
