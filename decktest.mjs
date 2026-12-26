import { CARDS, buildDeck, planGame } from './kohtuistung/src/data.js';
const B = Object.fromEntries(CARDS.map(c => [c.id, c]));
const ids = CARDS.map(c=>c.id); console.log('kaarte', CARDS.length, 'dup id', ids.length - new Set(ids).size);
const qs = CARDS.map(c=>c.q); console.log('dup q', qs.length-new Set(qs).size);
let bad = 0;
for (const [h, m, n] of [[1,30,3],[1,150,15],[3,90,5],[5,60,10],[6,90,10],[7,120,8],[10,150,15],[10,30,3],[8,150,1],[10,90,6]]) {
  for (let r = 0; r < 200; r++) {
    const { deck, plan } = buildDeck(Math.random, h, m, n);
    const seen = new Set();
    deck.forEach((e, i) => {
      const c = B[e.id], qc = e.q ? B[e.q] : c;
      if (!c.kind && c.cat !== 'a') { if (seen.has(e.id)) bad++; seen.add(e.id); }
      if (e.q) { if (seen.has(e.q)) bad++; seen.add(e.q); }
      if (!qc.kind && qc.cat !== 'a' && qc.heat > h) bad++;
      if (c.kind === 'reverse' && (n > 8 || n < 3)) bad++;
    });
    if (r === 0) console.log(h, m, n, JSON.stringify(plan), deck.map(e => { const c = B[e.id]; return c.cat === 'a' ? 'A' : c.kind ? c.kind[0].toUpperCase() + (e.q ? B[e.q].heat : '') : c.heat; }).join(' '));
  }
}
console.log('vigu', bad);
