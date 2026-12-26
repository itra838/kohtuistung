// Koostab prinditava paki kohtuistung/public/kohtuistung-kaardid.pdf (kõik kaardid koos tagakülgedega).
// Käivita mäng kohalikult (cd kohtuistung; npx wrangler dev) ja siis: node kaardi_pdf.mjs [http://localhost:8787]
// Tee seda uuesti, kui kaartide tekst või kujundus muutub.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] || 'http://localhost:8787';
const b = await chromium.launch();
const p = await b.newPage();
await p.goto(base + '/kaardimang#prindi');
await p.waitForSelector('[data-act=print]');
await p.evaluate(() => { window.print = () => {}; document.querySelector('[data-act=print]').click(); });
await p.emulateMedia({ media: 'print' });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(800);
if (!await p.evaluate(() => document.fonts.check('800 20px "Bricolage Grotesque"') && [...document.fonts].some(f => f.status === 'loaded'))) throw new Error('Kirjatüüp ei laadinud');
await p.pdf({ path: new URL('./kohtuistung/public/kohtuistung-kaardid.pdf', import.meta.url).pathname, preferCSSPageSize: true, printBackground: true });
await b.close();
