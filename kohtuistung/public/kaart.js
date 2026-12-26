// Kaartide kujundus. Sama kaart on lehel /kaardid, digitaalses pakis ja prindilehtedel.
import { ICONS } from '/ikoonid.js';

export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SHIELD = 'M4 4H96V58C96 86 73 101 50 109C27 101 4 86 4 58Z';
const star = (x, y, r) => '<path d="M' + x + ' ' + (y - r) + 'l' + r * .28 + ' ' + r * .72 + ' ' + r * .72 + ' ' + r * .28 + '-' + r * .72 + ' ' + r * .28 + '-' + r * .28 + ' ' + r * .72 + '-' + r * .28 + '-' + r * .72 + '-' + r * .72 + '-' + r * .28 + ' ' + r * .72 + '-' + r * .28 + 'z"/>';
// Vapikilbi jaotus: iga kaardiliik ja ülesandepakett on kaugelt äratuntav.
const FIELD = {
  m: '<path d="M0 112L100 12V112Z"/>',                                                    // kaldpool: aasta, mis läks
  u: '<path d="M0 112V84L50 34L100 84V112Z"/>',                                           // sarikas: ülespoole
  s: '<g class="st">' + star(18, 20, 8) + star(82, 20, 8) + star(18, 66, 5) + star(82, 66, 5) + star(50, 96, 6) + '</g>', // öötaevas
  y: '<path class="ln" d="M10 10H90V58C90 82 70 95 50 102C30 95 10 82 10 58Z"/>',         // topeltääris
  a: Array.from({ length: 8 }, (_, i) => { const p = k => { const t = k * Math.PI / 8; return (50 + 110 * Math.cos(t)).toFixed(1) + ' ' + (50 + 110 * Math.sin(t)).toFixed(1); }; return '<path d="M50 50L' + p(2 * i) + 'L' + p(2 * i + 1) + 'Z"/>'; }).join(''), // kiired
  e: '<path d="M50 0H100V54H50ZM0 54H50V112H0Z"/>',                                       // neljaks
  drama: '<path d="M0 0H16V112H0ZM32 0H48V112H32ZM64 0H80V112H64ZM96 0H100V112H96Z"/>',   // lavakardin
  rahvus: '<path d="M0 28q12.5-10 25 0t25 0 25 0 25 0V46q-12.5 10-25 0t-25 0-25 0-25 0ZM0 70q12.5-10 25 0t25 0 25 0 25 0V88q-12.5 10-25 0t-25 0-25 0-25 0Z"/>', // lained
  keha: '<path d="M0 0H50L0 50ZM100 0V50L0 150V100Z"/>',                                  // hoog
  seltskond: '<path d="M0 0H25V28H0ZM50 0H75V28H50ZM25 28H50V56H25ZM75 28H100V56H75ZM0 56H25V84H0ZM50 56H75V84H50ZM25 84H50V112H25ZM75 84H100V112H75Z"/>', // ruudud
  reegel: '',
};
let uid = 0;
function shield(field, icon) {
  const id = 'k' + ++uid;
  return '<svg class="kilp" viewBox="0 0 100 112" aria-hidden="true"><clipPath id="' + id + '"><path d="' + SHIELD + '"/></clipPath>' +
    '<g clip-path="url(#' + id + ')"><path class="f1" d="' + SHIELD + '"/><g class="f2">' + (FIELD[field] || '') + '</g></g><path class="fr" d="' + SHIELD + '"/>' +
    '<svg class="ik" x="18" y="18" width="64" height="64" viewBox="0 0 256 256">' + (ICONS[icon] || '') + '</svg></svg>';
}
const heatBar = n => '<div class="hullus" role="img" aria-label="Hullusaste ' + n + ' kümnest">' + Array.from({ length: 10 }, (_, i) => '<i class="' + (i < n ? 'on' + (i >= 6 ? ' h3' : i >= 3 ? ' h2' : '') : '') + '"></i>').join('') + '<b>' + n + '</b></div>';
const size = t => (t.length <= 45 ? 'q1' : t.length <= 68 ? 'q2' : t.length <= 82 ? 'q3' : 'q4');
const top = (a, b = '') => '<div class="ylemine"><span>' + esc(a) + '</span>' + (b ? '<span>' + esc(b) + '</span>' : '') + '</div>';
const wrap = (cls, inner) => '<article class="kaart ' + cls + '">' + inner + '</article>';

export const CAT_NAMES = { m: 'Möödunud aasta', u: 'Uus aasta', s: 'Südaöö', y: 'Ülemkohus', a: 'Aukaart', e: 'Erikaart' };

export const RULES = [
  { title: 'Kuidas mängida', items: ['Sega iga pakk eraldi: küsimused, ülesanded ja topeltülesanded. Igaüks saab ühe vaikimisõiguse.', 'Kohtunik tõmbab küsimuse ja loeb selle ette.', 'Kohtunik loeb kolmeni ja kõik näitavad näpuga, kellele see kõige paremini sobib. Enda peale näidata ei saa.', 'Kelle peale näidatakse kõige rohkem, on süüdistatav.', 'Viik? Igaüks räägib 15 sekundit ja näitate uuesti. Kes siis enim näppe saab, on süüdi.'] },
  { title: 'Ütlus ja otsus', items: ['Süüdistatav räägib 20 sekundit, miks teised just teda valisid, ja 20 sekundit enda kaitseks.', 'Teised näitavad pöialt: kas veenis?', 'Enamus alla: süüdi. Ta teeb ülesande ja jätab kaardi endale. Kohtunikuks saab vasak naaber.', 'Muidu on ta õige ja järgmine kohtunik.', 'Lõpus on Õhtu Süüdlane see, kellel on kõige rohkem ülesandekaarte.'] },
  { title: 'Erilised kaardid', items: ['Must Ülemkohus: süüdistatav vastab ausalt jah või ei ja põhjendab. Süüdi jäädes tõmbab ta topeltülesande.', 'Kuldne Aukaart: enim näpuga näidatu on austatud. Ütlust ega ülesannet pole. Ta jätab kaardi endale ja on järgmine kohtunik.', 'Erikaart muudab reegleid. Kui see käsib uue kaardi tõmmata ja tuleb aukaart või erikaart, tõmba veel üks.'] },
];

// x.type: 'rule' | 'silence' | 'own' | 'task' | puudub (küsimuskaart)
export function front(x) {
  if (x.type === 'rule') return wrap('reegel', top('Reeglid', x.nr + '/' + RULES.length) + '<h3>' + esc(x.title) + '</h3><ol>' + x.items.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>');
  if (x.type === 'silence') return wrap('vaikus', top('Üks kord mängus') + shield('reegel', 'vaikus') + '<h3>Vaikimisõigus</h3><p class="juhis">Anna see kaart ära ja jäta üks kohtuasi vahele: ei ütlust ega ülesannet.</p>');
  if (x.type === 'own') return wrap(x.pile === 'q' ? 'm oma' : 'yl oma', top(x.pile === 'q' ? 'Teie oma küsimus' : x.pile === 'x' ? 'Teie topeltülesanne' : 'Teie oma ülesanne') + shield(x.pile === 'q' ? 'm' : 'reegel', 'oma') + '<div class="read"><i></i><i></i><i></i><i></i></div>');
  if (x.type === 'task') return wrap((x.hard ? 'topelt' : 'yl') + ' ' + x.pkg, top(x.hard ? 'Topeltülesanne' : 'Ülesanne') + shield(x.pkg, x.id) + '<p class="tekst ' + size(x.q) + ' ul">' + esc(x.q) + '</p>' + '<div class="alumine">' + esc(x.pkgName) + '</div>');
  const text = x.pq || x.q;
  if (x.cat === 'e') return wrap(x.st ? 'e tunnistus' : 'e', top('Erikaart') + shield('e', x.id) + '<h3>' + esc(x.title) + '</h3>' + (x.st ? '<p class="vaide">„' + esc(x.st) + '“</p>' : '') + '<p class="juhis">' + esc(text) + '</p>');
  if (x.cat === 'a') return wrap('a', top('Aukaart') + shield('a', x.id) + '<p class="tekst ' + size(text) + '">' + esc(text) + '</p><div class="alumine">Austatu ei saa ülesannet</div>');
  return wrap(x.cat, top(CAT_NAMES[x.cat], x.cat === 'y' ? 'Vasta ausalt' : '') + shield(x.cat, x.id) + '<p class="tekst ' + size(text) + '">' + esc(text) + '</p>' + heatBar(x.heat));
}

const EMBLEM = '<svg class="embleem" viewBox="0 0 60 72" aria-hidden="true"><path class="e1" d="M2 2h56v38c0 17-14 26-28 30C16 66 2 57 2 40z"/><path class="e2" d="M15 22l15-8 15 8M30 14v34M20 48h20"/><path class="e3" d="M9 34l6-12 6 12a6 6 0 0 1-12 0zM39 34l6-12 6 12a6 6 0 0 1-12 0z"/></svg>';
const BACK = { q: ['', 'Kohtuistung'], t: ['tagat', 'Ülesanne'], x: ['tagax', 'Topeltülesanne'], r: ['tagar', 'Reeglid ja õigused'] };
// pile: 'q' küsimused, 't' ülesanded, 'x' topeltülesanded, 'r' reeglid ja vaikimisõigused
export const back = pile => wrap('taga ' + BACK[pile][0], '<div class="muster"></div>' + EMBLEM + '<b>' + BACK[pile][1] + '</b>');

// /cards.json → ülesandekaardid
export const taskCards = data => data.packages.flatMap(p =>
  p.list.map((q, i) => ({ type: 'task', id: p.key + '-' + i, q, pkg: p.key, pkgName: p.name }))
    .concat(p.hard.map((q, i) => ({ type: 'task', hard: true, id: p.key + '-x' + i, q, pkg: p.key, pkgName: p.name }))));
