// Kaardimäng: üks telefon käib käest kätte (digitaalne pakk) või prinditud kaardid.
import { front, back, taskCards, RULES, esc } from '/kaart.js';

const $ = s => document.querySelector(s);
const app = $('#app'), nav = $('#nav');
const PART = 20, TIE = 15; // sekundit: ütluse kumbki osa ja viigi kõne
const KEY = 'kohtuistung-kaardimang';
const MODS = ['judge', 'accomplice', 'reverse'];
const PKGS = [['sega', 'Kõik läbisegi'], ['drama', 'Draamakool'], ['rahvus', 'Rahvuslik kohus'], ['keha', 'Füüsiline kohus'], ['seltskond', 'Seltskonnakohus']];

let D, BY_ID, TASKS;
let tab = location.hash === '#prindi' ? 'prindi' : 'pakk';
const opt = { heat: 6, len: 60, n: 6, pkg: 'sega' };       // digitaalne pakk
const pr = { heat: 10, pkg: 'sega', backs: true };         // printimine
let ready = null;                                          // eelvaate pakk, millega mäng algab
let G = null;                                              // käimasolev mäng
let sound = true;

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const mins = m => (m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''));

// ---------- heli ja värin ----------
let ac = null;
function beep(f = 660, d = .09, at = 0) {
  if (!sound) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.start(t); o.stop(t + d);
  } catch {}
}
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };

// ekraan ei kustu, kui telefon on laual
let lock = null;
async function awake() { try { if (G && document.visibilityState === 'visible') lock = await navigator.wakeLock?.request('screen'); } catch {} }
const release = () => { try { lock?.release(); } catch {} lock = null; };
document.addEventListener('visibilitychange', awake);

// ---------- avaleht ----------
const chips = (list, cur, act) => '<div class="chips">' + list.map(([k, n]) => '<button data-act="' + act + '" data-k="' + k + '" class="' + (cur === k ? 'on' : '') + '" aria-pressed="' + (cur === k) + '">' + esc(n) + '</button>').join('') + '</div>';
const slider = (id, name, val, min, max, step, cls = '') => '<div class="rida"><div class="nimi"><label for="' + id + '">' + name + '</label><b id="' + id + 'V">' + val + '</b></div><input class="' + cls + '" type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '"></div>';

function home() {
  document.body.classList.remove('mang');
  nav.innerHTML = '<a href="/kaardid">Kõik kaardid</a>';
  const fan = [BY_ID[49], BY_ID[99], BY_ID[59], TASKS.find(t => t.id === 'keha-2')];
  app.innerHTML = '<h1 class="big">Kaardimäng</h1><p class="lead">Sama kohus, aga igaühel oma telefoni pole vaja. Üks loeb ette, teised näitavad näpuga.</p>' +
    '<div class="fan" aria-hidden="true">' + fan.map(front).join('') + '</div>' +
    '<div class="valik"><button data-act="tab" data-k="pakk" class="' + (tab === 'pakk' ? 'on' : '') + '" aria-pressed="' + (tab === 'pakk') + '"><b>Digitaalne pakk</b><small>Üks telefon segab ja jagab kaardid.</small></button>' +
    '<button data-act="tab" data-k="prindi" class="' + (tab === 'prindi' ? 'on' : '') + '" aria-pressed="' + (tab === 'prindi') + '"><b>Prindi kaardid</b><small>Päris pakk, mis jääb alles.</small></button></div>' +
    '<section class="panel" id="panel"></section>';
  panel();
}

function panel() {
  const P = $('#panel');
  if (tab === 'pakk') {
    P.innerHTML = slider('n', 'Mängijaid', opt.n, 3, 15, 1) + slider('heat', 'Hullus kuni', opt.heat, 1, 10, 1, 'heatr') + slider('len', 'Pikkus', mins(opt.len), 30, 150, 15) +
      '<div class="rida"><div class="nimi"><span>Ülesanded</span></div>' + chips(PKGS, opt.pkg, 'pkg') + '</div>' +
      '<p class="kokku" id="kokku" aria-live="polite"></p>' +
      '<button class="pri" data-act="start" disabled>Sega pakk ja alusta</button>' +
      '<h2>Kuidas käib</h2><ol class="samm"><li><b>Telefon on kohtuniku käes.</b> Ta tõmbab kaardi ja loeb selle ette.</li><li><b>Kolme peale näitavad kõik näpuga</b>, kellele see kõige paremini sobib. Enda peale näidata ei saa.</li><li><b>Süüdistatav saab sõna:</b> 20 sekundit, miks just tema, ja 20 sekundit kaitseks.</li><li><b>Pöial üles või alla:</b> kas veenis? Kui ei, tõmbab ta ülesande.</li><li>Pärast iga kaarti ütleb pakk, kelle kätte telefon läheb.</li></ol>';
    for (const [id, k] of [['n', 'n'], ['heat', 'heat'], ['len', 'len']]) {
      const el = $('#' + id); el.value = opt[k];
      el.oninput = () => { opt[k] = +el.value; $('#' + id + 'V').textContent = k === 'len' ? mins(opt.len) : opt[k]; preview(); };
    }
    preview();
  } else {
    P.innerHTML = slider('pheat', 'Hullus kuni', pr.heat, 1, 10, 1, 'heatr') +
      '<div class="rida"><div class="nimi"><span>Ülesanded</span></div>' + chips(PKGS, pr.pkg, 'ppkg') + '</div>' +
      '<label class="lyliti"><input type="checkbox" id="backs"' + (pr.backs ? ' checked' : '') + '>Prindi ka kaartide tagaküljed</label>' +
      '<p class="kokku" id="kokku" aria-live="polite"></p>' +
      '<button class="pri" data-act="print">Prindi</button><a class="btn sec" href="/kohtuistung-kaardid.pdf" download>Laadi alla kogu pakk PDF-ina</a>' +
      '<h2>Nii saad päris paki</h2><ol class="samm"><li id="kahepoolne"></li><li><b>Mõõtkava 100%</b> (mitte „Mahuta lehele“). Siis on kaardid 63 × 88 mm ja sobivad tavalistesse kaardikiledesse.</li><li><b>Paksem paber</b>, 200–300 g/m², teeb kaardid mängitavaks. Trükikojale saada PDF.</li><li><b>Lõika mööda jooni</b> ja sega iga pakk eraldi. Sinise tagaküljega on küsimused, punasega ülesanded ja mustaga topeltülesanded.</li><li>Tühjadele kaartidele kirjutage <b>oma küsimused ja ülesanded</b>.</li></ol>';
    const h = $('#pheat'); h.value = pr.heat; h.oninput = () => { pr.heat = +h.value; $('#pheatV').textContent = pr.heat; printInfo(); };
    $('#backs').onchange = e => { pr.backs = e.target.checked; printInfo(); };
    printInfo();
  }
}

let pvT = 0, pvN = 0;
function preview() {
  ready = null;
  const b = $('[data-act=start]'); if (b) b.disabled = true;
  clearTimeout(pvT);
  const my = ++pvN;
  pvT = setTimeout(async () => {
    try {
      const r = await (await fetch('/pakk.json?hullus=' + opt.heat + '&pikkus=' + opt.len + '&n=' + opt.n)).json();
      if (my !== pvN) return;
      ready = r;
      if (!$('#kokku') || tab !== 'pakk') return;
      $('#kokku').innerHTML = '<b>' + r.deck.length + ' kaarti, umbes ' + mins(r.plan.minutes) + '</b>' + (r.plan.short ? 'Nii taltsaid kaarte rohkem pole. Pikemaks mänguks tõsta hullust.' : 'Algab rahulikult, läheb lainetena hullemaks ja vahele tuleb kiitust.');
      $('[data-act=start]').disabled = false;
    } catch { if (my === pvN && $('#kokku')) $('#kokku').innerHTML = '<span class="viga">Pakki ei õnnestunud segada. Kontrolli internetti ja liiguta mõnda liugurit.</span>'; }
  }, 180);
}

// ---------- printimine ----------
// Iga pakk on eraldi lehtedel, nii et lehe kõik tagaküljed on ühesugused.
function piles() {
  const task = TASKS.filter(t => pr.pkg === 'sega' || t.pkg === pr.pkg);
  const fill = (list, pile) => { while (list.length % 9) list.push({ type: 'own', pile }); return list; };
  const out = [
    ['r', RULES.map((r, i) => ({ type: 'rule', nr: i + 1, ...r })).concat(Array.from({ length: 15 }, () => ({ type: 'silence' })))],
    ['q', fill(D.cards.filter(c => c.cat === 'a' || (c.cat === 'e' && c.kind !== 'confession') || c.heat <= pr.heat), 'q')],
    ['t', fill(task.filter(t => !t.hard), 't')],
  ];
  if (pr.heat >= 7) out.push(['x', fill(task.filter(t => t.hard), 'x')]);
  return out;
}
function printInfo() {
  const p = piles(), cards = p.reduce((a, [, l]) => a + l.length, 0), own = p.reduce((a, [, l]) => a + l.filter(x => x.type === 'own').length, 0);
  $('#kokku').innerHTML = '<b>' + cards + ' kaarti, ' + cards / 9 + ' A4 lehte</b>Nende seas on 3 reeglikaarti, 15 vaikimisõigust' + (own ? ' ja ' + own + (own === 1 ? ' tühi kaart' : ' tühja kaarti') + ' teie enda ideedele' : '') + '.';
  $('#kahepoolne').innerHTML = pr.backs ? '<b>Prindi kahepoolselt</b>, pööre pikast servast. Ühepoolse printeriga prindi enne paaritud lehed ja siis samale paberile paarislehed.' : '<b>Ühepoolne print.</b> Hoia pakid lahus, sest tagant on kõik kaardid valged.';
}
const VARS = { q: '#1440a8', t: '#d3233a', x: '#0b0f1e', r: '#071d57' };
function buildSheets() {
  let html = '';
  for (const [pile, list] of piles()) for (let i = 0; i < list.length; i += 9) {
    const nine = list.slice(i, i + 9);
    html += '<div class="leht"><div class="ruudustik">' + nine.map(front).join('') + '</div></div>';
    if (pr.backs) html += '<div class="leht tagumine" style="--vars:' + VARS[pile] + '"><div class="ruudustik">' + back(pile).repeat(9) + '</div></div>';
  }
  $('#lehed').innerHTML = html;
}
// Ctrl+P ja brauseri menüü peavad andma samad lehed mis nupp.
addEventListener('beforeprint', () => { if (D && !G && tab === 'prindi') buildSheets(); });

// ---------- digitaalne mäng ----------
const save = () => { try { G ? sessionStorage.setItem(KEY, JSON.stringify(G)) : sessionStorage.removeItem(KEY); } catch {} };
const entry = () => G.deck[G.pos];
const special = () => { const c = BY_ID[entry().id]; return c.kind ? c : null; };
const question = () => BY_ID[entry().q || entry().id];
const supreme = () => question().cat === 'y';

function start() {
  if (!ready) return;
  const pick = hard => shuffle(TASKS.filter(t => !!t.hard === hard && (opt.pkg === 'sega' || t.pkg === opt.pkg)).map(t => t.id));
  G = { deck: ready.deck, pos: 0, step: 'pakk', tasks: { n: pick(false), h: pick(true) }, used: { n: 0, h: 0 }, task: null, guilty: 0, free: 0, honor: 0 };
  scrollTo(0, 0);
  awake(); render();
}
function go(step, isNew = false) { stopClock(); G.step = step; render(isNew); }
function nextCard() { G.pos++; G.task = null; go(G.pos >= G.deck.length ? 'lopp' : 'pakk'); }
function drawTask() {
  const k = supreme() ? 'h' : 'n', list = G.tasks[k];
  G.task = list[G.used[k]++ % list.length];
  G.guilty++;
  beep(180, .25); beep(140, .3, .16); buzz([120, 60, 180]);
  go('ylesanne', true);
}

let clock = 0, counting = 0;
const stopClock = () => { clearInterval(clock); clearInterval(counting); clock = counting = 0; };
function runClock(sec, done) {
  const end = Date.now() + sec * 1000;
  const tick = () => {
    const left = Math.max(0, end - Date.now()), el = $('.kell');
    if (!el) return stopClock();
    el.querySelector('i').style.width = left / sec / 10 + '%';
    el.querySelector('b').textContent = Math.ceil(left / 1000);
    el.classList.toggle('lopp', left < 5000);
    if (!left) { stopClock(); beep(520, .2); beep(390, .35, .2); buzz([200, 80, 200]); done(); }
  };
  clock = setInterval(tick, 100); tick();
}
function countdown(then) {
  if (counting) return;
  let n = 3;
  const o = document.createElement('div'); o.className = 'ule'; $('.laud').append(o);
  document.querySelectorAll('.juht button').forEach(b => { b.disabled = true; });
  const show = () => {
    o.innerHTML = n ? '<div class="nr">' + n + '</div>' : '<div class="nr sona">Näita!</div>';
    beep(n ? 520 : 1040, n ? .09 : .3); buzz(n ? 40 : 160);
  };
  show();
  counting = setInterval(() => {
    n--;
    if (n >= 0) return show();
    clearInterval(counting); counting = 0; then();
  }, 850);
}

const btn = (act, label, cls = 'pri') => '<button class="' + cls + '" data-act="' + act + '">' + label + '</button>';
const clockHtml = '<div class="kell"><span class="riba"><i></i></span><b></b></div>';
const silence = '<div class="vaike">' + btn('vaikus', 'Kasutab vaikimisõigust', 'ghost') + '</div>';
const NOTE_PASS = 'Anna telefon vasakule. Uus kohtunik tõmbab järgmise kaardi.';

// Iga samm: mis kaart on laual, mida öelda ja millised nupud.
function view() {
  const e = entry(), sp = special(), kind = sp?.kind, honor = question().cat === 'a';
  const q = question();
  switch (G.step) {
    case 'pakk': return { deck: 'q', say: G.pos ? 'Kohtunik, tõmba kaart.' : 'Esimene kohtunik on see, kelle käes on telefon.', act: btn('tomba', 'Tõmba kaart') };
    case 'erikaart': return { card: sp, say: '<span>Loe erikaart ette. Selle reegel kehtib <b>järgmisele küsimusele</b>.</span>', act: btn('kysimus', 'Tõmba küsimus') };
    case 'kaart':
      if (kind === 'cross') return { card: sp, say: 'Küsige ja kuulake vastus ära.', act: btn('edasi', 'Järgmine kaart') };
      if (kind === 'judge') return { card: q, say: '<span><b>Kohtuniku otsus:</b> kohtunik valib süüdistatava üksi ja põhjendab valikut valjult.</span>', act: btn('ytlus', 'Süüdistatav on valitud') };
      return {
        card: sp && !MODS.includes(kind) ? sp : q,
        say: kind === 'reverse' ? '<span><b>Tagurpidi kohus:</b> süüdistatav on see, kelle peale näidatakse kõige vähem.</span>'
          : kind === 'accomplice' ? '<span><b>Kaasosaline:</b> süüdistatav valib endale kaaslase ja nad teevad kõik koos.</span>'
          : kind === 'confession' ? 'Kõigepealt käed, silmad kinni. Siis loe kolmeni ja näidake.'
          : honor ? 'Loe ette. Kes siit seltskonnast väärib kiitust?' : 'Loe ette. Kolme peale näitavad kõik näpuga.',
        act: btn('loe', 'Loe kolmeni') + '<div class="vaike">' + btn('edasi', 'Jäta see kaart vahele', 'ghost') + '</div>',
      };
    case 'naidatud': {
      const card = sp && !MODS.includes(kind) ? sp : q;
      if (honor) return { card, say: '<span><b>Enim näppe saanu on austatud.</b> Kes tahab, ütleb ühe lausega, miks.</span>', act: btn('au', 'Aplaus! Järgmine kaart') };
      return {
        card, say: kind === 'reverse' ? '<span>Kelle peale näidati <b>kõige vähem</b>? Viigi korral valib kohtunik.</span>' : '<span>Kelle peale näidati <b>kõige rohkem</b>?</span>',
        act: btn('ytlus', 'Süüdistatav on selge') + '<div class="vaike">' + (kind === 'reverse' ? '' : btn('viik', 'Jäi viiki', 'ghost')) + btn('loe', 'Loe uuesti', 'ghost') + '</div>',
      };
    }
    case 'viik': return { card: q, say: '<span><b>Viik!</b> Igaüks räägib oma kaitseks ' + TIE + ' sekundit. Siis näidake uuesti, kes neist on süüdi.</span>', clock: true, act: '<div class="kaks">' + btn('viigikell', 'Uus kõneleja', 'sec') + btn('viigiloe', 'Loe kolmeni') + '</div>' };
    case 'viigiotsus': return { card: q, say: '<span>Enim näppe saanu on <b>süüdi</b>. Kui jälle viik, otsustab kohtunik.</span>', act: btn('syydi', 'Tõmba ülesanne') + silence };
    case 'ytlus1': return { card: q.kind ? sp : q, say: supreme() ? '<span><b>Vasta ausalt: jah või ei?</b> Ja miks teised just sind valisid?</span>' : '<span><b>Miks mind süüdistatakse?</b> Arva ära, miks teised just sind valisid.</span>', clock: true, act: btn('ytlus2', 'Edasi: minu kaitse') + silence };
    case 'ytlus2': return { card: q.kind ? sp : q, say: '<span><b>Minu kaitse.</b> Miks see kindlasti sina ei ole?</span>', clock: true, act: btn('zyrii', 'Kaitse on lõppenud') + silence };
    case 'zyrii': return { card: q.kind ? sp : q, say: '<span><b>Kas veenis?</b> Kõik teised näitavad pöialt. Võrdne seis päästab süüdistatava.</span>', act: '<div class="kaks">' + btn('syydi', 'Ei veennud', 'sec') + btn('oige', 'Veenis') + '</div>' };
    case 'ylesanne': return { card: TASKS.find(t => t.id === G.task), backOf: supreme() ? 'x' : 't', say: '<span><b>Süüdi!</b> ' + (kind === 'accomplice' ? 'Tehke ülesanne koos ära.' : 'Tee ülesanne ära.') + ' Siis läheb telefon vasakule.</span>', act: btn('edasi', 'Tehtud. Järgmine kaart') };
    case 'oige': return { deck: 'q', say: '<span><b>Õige!</b> Telefon läheb süüdistatava kätte. Tema on järgmine kohtunik.</span>', act: btn('tombaUus', 'Tõmba kaart') };
    case 'austatud': return { deck: 'q', say: '<span>Telefon läheb <b>austatu</b> kätte. Tema on järgmine kohtunik.</span>', act: btn('tombaUus', 'Tõmba kaart') };
    case 'vaikus': return { deck: 'q', say: '<span><b>Vaikimisõigus.</b> Kaart jääb vahele, aga rohkem ta seda kasutada ei saa. ' + NOTE_PASS + '</span>', act: btn('tombaUus', 'Tõmba kaart') };
  }
}

function render(isNew = false) {
  save();
  document.body.classList.add('mang');
  nav.innerHTML = '<span class="loend">' + (G.step === 'lopp' ? '' : (G.pos + 1) + '/' + G.deck.length) + '</span>' + btn('heli', sound ? 'Heli sees' : 'Heli väljas', 'ghost') + btn('lopeta', 'Lõpeta', 'ghost');
  if (G.step === 'lopp') {
    release();
    app.innerHTML = '<div class="lopuks"><h1 class="big">Istung on lõppenud</h1><p class="lead">Viimane hääletus: lugege kolmeni ja näidake näpuga, kes on <b>Õhtu Süüdlane</b>. Tema peab lühikese lõpukõne.</p><div class="arvud"><div><b>' + G.guilty + '</b>süüdi</div><div><b>' + G.free + '</b>õigeks</div><div><b>' + G.honor + '</b>kiidetud</div></div>' + btn('uuesti', 'Uus pakk') + '</div>';
    return;
  }
  const v = view();
  const table = v.deck ? '<button class="pakk" data-act="' + (G.step === 'pakk' ? 'tomba' : 'tombaUus') + '" aria-label="Tõmba kaart">' + back('q').repeat(3) + '</button>'
    : '<div class="poore">' + front(v.card) + back(v.backOf || 'q') + '</div>';
  app.innerHTML = '<div class="laud"><div class="koht' + (isNew ? ' uus' : '') + '">' + table + '</div></div><div class="juht"><div class="mis" aria-live="polite">' + v.say + '</div>' + (v.clock ? clockHtml : '') + v.act + '</div>';
  if (G.step === 'ytlus1') runClock(PART, () => go('ytlus2'));
  if (G.step === 'ytlus2') runClock(PART, () => go('zyrii'));
  if (G.step === 'viik') runClock(TIE, () => {});
}

const drawNow = () => { beep(300, .06); buzz(20); go(MODS.includes(special()?.kind) ? 'erikaart' : 'kaart', true); };
let quitT = 0;
const ACT = {
  tab: k => { tab = k; history.replaceState(null, '', k === 'prindi' ? '#prindi' : location.pathname); document.querySelectorAll('.valik button').forEach(b => { const on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); panel(); },
  pkg: (k, b) => { opt.pkg = k; mark(b); },
  ppkg: (k, b) => { pr.pkg = k; mark(b); printInfo(); },
  start,
  print: () => { buildSheets(); (document.fonts?.ready || Promise.resolve()).then(() => print()); },
  tomba: drawNow,
  tombaUus: () => { G.pos++; if (G.pos >= G.deck.length) return go('lopp'); drawNow(); },
  kysimus: () => { beep(300, .06); go('kaart', true); },
  loe: () => countdown(() => go('naidatud')),
  viik: () => go('viik'),
  viigikell: () => go('viik'),
  viigiloe: () => { stopClock(); countdown(() => go('viigiotsus')); },
  ytlus: () => go('ytlus1'),
  ytlus2: () => go('ytlus2'),
  zyrii: () => go('zyrii'),
  syydi: drawTask,
  oige: () => { G.free++; beep(660, .15); beep(880, .15, .12); beep(1100, .3, .24); turn('oige'); },
  au: () => { G.honor++; beep(660, .15); beep(880, .15, .12); beep(1100, .3, .24); turn('austatud'); },
  vaikus: () => turn('vaikus'),
  edasi: () => nextCard(),
  heli: (_, b) => { sound = !sound; b.textContent = sound ? 'Heli sees' : 'Heli väljas'; beep(); },
  // kaks vajutust, et pakk kogemata ei kaoks
  lopeta: (_, b) => {
    if (G.step !== 'lopp' && !b.dataset.kindel) { b.dataset.kindel = 1; b.textContent = 'Kindel?'; clearTimeout(quitT); quitT = setTimeout(() => { delete b.dataset.kindel; b.textContent = 'Lõpeta'; }, 3000); return; }
    quit();
  },
  uuesti: quit,
};
// viimase kaardi järel pole enam midagi tõmmata
const turn = step => go(G.pos + 1 >= G.deck.length ? 'lopp' : step);
const mark = b => b.parentNode.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
function quit() { stopClock(); release(); G = null; save(); home(); }

document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled && !counting) ACT[b.dataset.act]?.(b.dataset.k, b); });

fetch('/cards.json', { cache: 'no-cache' }).then(r => r.json()).then(d => {
  D = d; BY_ID = Object.fromEntries(d.cards.map(c => [c.id, c])); TASKS = taskCards(d);
  // telefon värskendas lehte: jätka samast kohast
  try { G = JSON.parse(sessionStorage.getItem(KEY)); } catch {}
  if (G && G.deck?.every(x => BY_ID[x.id] && (!x.q || BY_ID[x.q]))) { awake(); render(); } else { G = null; home(); }
}).catch(() => { app.innerHTML = '<p class="lead">Kaarte ei õnnestunud laadida. Proovi lehte uuesti avada.</p>'; });
