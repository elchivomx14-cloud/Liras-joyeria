import { readFileSync, writeFileSync } from 'node:fs';
const S = n => readFileSync(new URL('./src/' + n, import.meta.url), 'utf8');
const OUT = process.env.OUT_PATH ? process.env.OUT_PATH : new URL('../public/index.html', import.meta.url);
const st = JSON.parse(S('state.json')), dims = JSON.parse(S('dims.json'));
const cardSrc = S('card.js'), cardHTML = new Function(cardSrc + ';return cardHTML')();
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const link = t => `https://wa.me/${st.cfg.wa}?text=${encodeURIComponent(t)}`;
const thumb = s => s.startsWith('img/') ? 'img/t/' + s.slice(4) : s;
const WAP = 'M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm5.8 14.2c-.2.7-1.4 1.3-1.9 1.3-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5-4.5-.2-.2-1.2-1.6-1.2-3s.8-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.2c.1.2.1.4 0 .6l-.4.6-.4.5c-.2.2-.3.4-.1.7.2.3.8 1.3 1.7 2.1 1.2 1 2.2 1.4 2.5 1.5.3.2.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.2.5.2.6.3.1.2.1.8-.2 1.6Z';
const WA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${WAP}"/></svg>`;
let ticks = '';
for (let i = 0; i < 60; i++) { const a = i * 6; if (i % 5 === 0) { const big = i % 15 === 0; ticks += `<line x1="100" y1="12" x2="100" y2="${big ? 28 : 24}" stroke="#d8b45a" stroke-width="${big ? 4 : 3}" transform="rotate(${a} 100 100)"/>`; } else ticks += `<line x1="100" y1="12" x2="100" y2="16" stroke="#f2ecdc" stroke-opacity=".55" stroke-width=".9" transform="rotate(${a} 100 100)"/>`; }
let id = 0, body = S('body.html');
const prerender = {};
for (const k of Object.keys(st.cats)) prerender[k] = st.cats[k].map((p, j) => `<article class="card cd">${cardHTML(p, id++, { dim: dims, esc, thumb, link, can: false, k, j })}</article>`).join('');
body = body.replace(/\{\{cards:(\w+)\}\}/g, (_, k) => prerender[k] || '').replace(/\{\{n:(\w+)\}\}/g, (_, k) => (st.cats[k] || []).length).replace(/\{\{wp:(\w+):(\d+)\}\}/g, (_, k, j) => { const p = (st.cats[k] || [])[+j]; return p ? thumb(p.s) : 'img/logo.jpg'; }).replace(/\{\{WAL\}\}/g, WA).replace(/\{\{WA\}\}/g, WA).replace('{{TICKS}}', ticks);
// vínculos de WhatsApp e Instagram ya listos en el HTML (sin esperar al script)
body = body.replace(/data-wa="([^"]*)" href="#"/g, (_, t) => `data-wa="${t}" href="${link(t)}"`);
const ld = { '@context': 'https://schema.org', '@type': 'JewelryStore', name: 'Lira’s Joyería', description: 'Oro 18k, relojes y reparaciones. El Rosal, Caracas y La Guaira, Venezuela.', areaServed: ['Caracas', 'La Guaira'], address: { '@type': 'PostalAddress', addressLocality: 'El Rosal, Caracas', addressCountry: 'VE' }, sameAs: ['https://www.instagram.com/liras_joyeria/'] };
const head = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Lira’s Joyería · Oro 18k en Caracas y La Guaira</title>
<meta name="description" content="Lira’s Joyería: oro 18k, relojes y reparaciones. El Rosal, Caracas y La Guaira, Venezuela.">
<meta name="theme-color" content="#050807">
<meta property="og:type" content="website"><meta property="og:locale" content="es_VE"><meta property="og:title" content="Lira’s Joyería · Oro 18k en Caracas y La Guaira"><meta property="og:description" content="Cadenas, zarcillos, anillos, pulseras y relojes. Reparación de prendas. El Rosal, Caracas y La Guaira."><meta property="og:image" content="img/hero.jpg">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/anton.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="fonts/cardo-italic.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="fonts/dmsans.woff" as="font" type="font/woff" crossorigin>
<script>(function(d){d.classList.add("js");if(!matchMedia("(prefers-reduced-motion:reduce)").matches)d.classList.add("w3d");setTimeout(function(){d.classList.add("ld")},4000)})(document.documentElement)</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>
${S('style.css').replace('@@SPRING@@', S('spring.txt'))}</style></head><body>
`;
const tail = `
<script type="application/json" id="st0">${JSON.stringify(st)}</script>
<script type="application/json" id="dims">${JSON.stringify(dims)}</script>
<script type="module">${cardSrc}
${S('app.js')}</script>
</body></html>
`;
writeFileSync(OUT, head + body + tail);
console.log('index.html', Math.round((head + body + tail).length / 1024) + ' KB');
