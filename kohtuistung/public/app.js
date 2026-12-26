{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'kohtuistung';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const save = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };

let me = load();          // { id, name, mute }
let S = null, ME = null, INFO = null, off = 0, ws = null, draft = '', qDraft = '';
const MOTION = !matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- ühendus ----------
function connect() {
  ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
  ws.onopen = () => { $('#conn').hidden = true; send(me.id ? { t: 'join', id: me.id, name: me.name } : { t: 'peek' }); };
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.t === 'you') { me = { ...me, id: m.id, name: m.name }; save(me); }
    else if (m.t === 'forget') { me = { mute: me.mute }; save(me); ME = null; render(); }
    else if (m.t === 'info') INFO = m;
    else if (m.t === 'err') toast(m.msg);
    else if (m.t === 'state') { S = m.s; ME = m.me; off = m.now - Date.now(); render(); }
  };
  ws.onclose = () => { $('#conn').hidden = false; setTimeout(connect, 1500); };
}
const send = m => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };

// ---------- abi ----------
const P = id => (S?.players || []).find(p => p.id === id);
const nm = id => esc(P(id)?.name || '–');
const isMe = id => ME && id === ME.id;
const now = () => Date.now() + off;
const solo = () => S.players.length === 1;

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.append(t); setTimeout(() => t.remove(), 3200);
}

function ask(title, text, yes, fn) {
  $('#cTitle').textContent = title; $('#cText').textContent = text; $('#cYes').textContent = yes;
  const d = $('#confirm');
  $('#cYes').onclick = () => { d.close(); fn(); };
  $('#cNo').onclick = () => d.close();
  d.showModal();
}

const COLORS = 6;
const avc = id => 'c' + ([...String(id)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7) % COLORS + 1);
const ini = name => esc(([...String(name || '?').trim()][0] || '?').toUpperCase());
const av = (id, lg) => '<span class="av ' + avc(id) + (lg ? ' lg' : '') + '" aria-hidden="true">' + ini(P(id)?.name) + '</span>';
const names = ids => ids.map(nm).join(', ').replace(/, ([^,]*)$/, ' ja $1');

const heat = n => '<span class="heat" aria-label="Hullusaste ' + n + ' kümnest">' + Array.from({ length: 10 }, (_, i) => '<i class="' + (i < n ? 'on' + (i >= 6 ? ' h3' : i >= 3 ? ' h2' : '') : '') + '"></i>').join('') + '</span>';
const caseNo = () => 'Kohtuasi ' + String(S.pos + 1).padStart(2, '0') + '/' + S.total;

function caseSheet() {
  const c = S.card;
  if (!c) return '';
  const q = S.question;
  if (S.honor) return '<section class="case a"><div class="head"><span>' + caseNo() + '</span><span class="tag">Aukaart</span></div><div class="q">' + esc(q) + '</div><div class="foot">Positiivne küsimus. Austatu ei saa ülesannet.</div></section>';
  if (c.kind) {
    const inner = c.kind === 'confession' ? '<div class="q2">„' + esc(c.st) + '“</div><div class="q">' + esc(c.q) + '</div>'
      : c.kind === 'cross' ? '<div class="q">' + esc(c.q) + '</div>'
      : '<div class="q">' + esc(c.q) + '</div>' + (q ? '<div class="q2">' + esc(q) + '</div>' : '');
    const sup = S.supreme ? '<div class="foot">' + heat(c.heat) + '<span>Ülemkohus · ' + c.heat + '/10</span></div>' : '';
    return '<section class="case e"><div class="head"><span>' + caseNo() + '</span><span class="tag">Erikaart</span></div><div class="title">' + esc(c.title) + '</div>' + inner + sup + '</section>';
  }
  return '<section class="case ' + (c.cat === 'y' ? 'y' : '') + '"><div class="head"><span>' + caseNo() + '</span><span class="tag">' + esc(c.catName) + '</span></div><div class="q">' + esc(q) + '</div><div class="foot">' + heat(c.heat) + '<span>' + c.heat + '/10</span></div></section>';
}
// lühike küsimuse meeldetuletus hilisemates faasides
const qLine = () => S.question ? '<p class="cq2">' + esc(S.question) + '</p>' : '';

const judgeLine = text => '<div class="judge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 3.5l6 6M11 7l6 6M12.75 5.25l-6.5 6.5M3 21l7.5-7.5"/></svg><span>' + text + '</span></div>';

function timerBar(max = 45000) {
  if (!S.deadline) return '';
  return '<div class="timer" aria-hidden="true"><i data-dl="' + S.deadline + '" data-max="' + max + '"></i></div>';
}
setInterval(() => {
  document.querySelectorAll('[data-dl]').forEach(el => {
    const left = Math.max(0, +el.dataset.dl - now());
    el.style.width = Math.min(100, left / (+el.dataset.max || 45000) * 100) + '%';
  });
  document.querySelectorAll('[data-sec]').forEach(el => { el.textContent = Math.ceil(Math.max(0, +el.dataset.sec - now()) / 1000); });
}, 250);

// elav hääletusriba: kui palju on vastanud ja kes veel mõtleb
function progress(label, max = 45000) {
  const done = S.voted.length, all = done + S.waiting.length;
  const pct = all ? done / all * 100 : 0;
  return '<div class="live"><div class="prog"><span>' + label + '</span><span><b>' + done + '</b> / ' + all + ' vastanud</span></div>' +
    '<div class="vbar"><i style="width:' + pct + '%"></i></div>' +
    (S.waiting.length ? '<p class="wait">Veel mõtlevad: ' + S.waiting.map(id => '<span>' + av(id) + nm(id) + '</span>').join('') + '</p>' : '') +
    '</div>' + timerBar(max);
}

function voteGrid(ids, chosen, act, exclude) {
  return '<div class="grid">' + ids.filter(id => id !== exclude).map(id => {
    const p = P(id);
    const sub = isMe(id) ? 'sina' : p.online ? '' : 'eemal';
    return '<button data-act="' + act + '" data-id="' + esc(id) + '" class="' + (chosen === id ? 'sel' : '') + '">' + av(id) + '<span class="nm">' + esc(p.name) + (sub ? '<span class="off">' + sub + '</span>' : '') + '</span></button>';
  }).join('') + '</div>';
}

// ---------- heli, värin ja konfetti ----------
let AC = null;
const audio = () => {
  if (me.mute) return null;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; }
  return AC;
};
document.addEventListener('pointerdown', () => { if (!me.mute) audio(); }, { once: true });
function knock(ac, t, vol = 1) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(48, t + .16);
  g.gain.setValueAtTime(.9 * vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .22);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .25);
  const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * .04, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; const ng = ac.createGain(); ng.gain.value = .7 * vol;
  n.buffer = b; n.connect(f).connect(ng).connect(ac.destination); n.start(t);
}
function gavel(times = 2) { const ac = audio(); if (!ac) return; const t = ac.currentTime + .02; for (let i = 0; i < times; i++) knock(ac, t + i * .28, i === times - 1 ? 1 : .75); }
function applause() {
  const ac = audio(); if (!ac) return;
  const len = 2.6, sr = ac.sampleRate, b = ac.createBuffer(1, sr * len, sr), d = b.getChannelData(0);
  for (let k = 0; k < 95; k++) { // üksikud plaksud
    const at = Math.floor(Math.random() * (len - .15) * sr), dur = Math.floor(sr * (.015 + Math.random() * .02)), amp = .25 + Math.random() * .5;
    for (let i = 0; i < dur; i++) d[at + i] += (Math.random() * 2 - 1) * amp * Math.pow(1 - i / dur, 2);
  }
  for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, i / (sr * .3), (d.length - i) / (sr * .8));
  const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = .6; g.gain.value = .9;
  src.buffer = b; src.connect(f).connect(g).connect(ac.destination); src.start();
}
function whoosh() { // ratta klõpsud
  const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime;
  for (let i = 0; i < 22; i++) { const t = t0 + 2.4 * (1 - Math.pow(1 - i / 22, 2.2)); const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = 900; g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + .03); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .04); }
}
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
function confetti(gold) {
  if (!MOTION) return;
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  const cols = gold ? ['#ffc93c', '#ffe7a3', '#1440a8', '#e0a100'] : ['#ffc93c', '#9fc0ff', '#ff9aa6', '#7fe0b4', '#1440a8', '#d6b8ff'];
  for (let i = 0; i < 80; i++) {
    const e = document.createElement('i');
    e.style.cssText = 'left:' + Math.random() * 100 + '%;background:' + cols[i % cols.length] + ';animation-delay:' + Math.random() * .5 + 's;animation-duration:' + (1.8 + Math.random() * 1.4) + 's;--r:' + (Math.random() * 720 - 360) + 'deg;--x:' + (Math.random() * 120 - 60) + 'px';
    box.append(e);
  }
  document.body.append(box); setTimeout(() => box.remove(), 4000);
}

const SPIN_MS = 2600;
const fx = {}; // mis efektid on selle kaardi jaoks juba mängitud
function effects() {
  if (!S || !ME) return;
  const k = S.pos + ':' + S.phase;
  if (fx[k]) return;
  fx[k] = now();
  const v = S.verdict;
  if (S.phase === 'verdict' && v) {
    if (v.result === 'guilty') {
      if (MOTION && v.reel) { whoosh(); setTimeout(() => { gavel(2); if (isMe(v.guilty) || isMe(v.partner)) buzz([180, 80, 180]); }, SPIN_MS); }
      else { gavel(2); if (isMe(v.guilty) || isMe(v.partner)) buzz([180, 80, 180]); }
    } else if (v.result === 'free') { gavel(1); confetti(); }
    else gavel(1);
  }
  if (S.phase === 'honor') { applause(); confetti(true); }
  if ((S.phase === 'testimony' || S.phase === 'partner') && (isMe(S.accused))) buzz([250, 100, 250]);
  if (S.phase === 'faceoff' && S.sub?.stage === 'talk' && S.sub.cands.some(isMe)) buzz([250, 100, 250]);
}

// ---------- vaated ----------
const cardsLink = () => '<a class="cardslink" href="/kaardimang"><span><b>Mängi kaardimänguna</b><small>Üks telefon jagab kaarte või prindi päris pakk. Igaühel oma telefoni pole vaja.</small></span><span aria-hidden="true">→</span></a>' +
  '<a class="cardslink" href="/kaardid"><span><b>Kõik kaardid</b><small>Lehitse küsimusi ja ülesandeid.</small></span><span aria-hidden="true">→</span></a>';
function vJoin() {
  const started = S && S.phase !== 'lobby';
  const offline = started ? S.players.filter(p => !p.online) : [];
  return '<div class="stack screen"><div class="hero">' + document.querySelector('.bar .emb').outerHTML + '<h1 class="big">Kohus <em>kogunes.</em></h1><p class="lead">' + (started ? 'Istung juba käib. Kui telefon sulgus, sisesta sama nimi ja saad oma koha tagasi.' : 'Sisesta oma nimi ja astu kohtusaali. Mängida saab 3–15 inimesega. Kui kõik on kohal, saab igaüks istungi alustada.') + '</p></div>' +
    '<form id="joinForm" class="stack"><label class="lbl" for="nameIn">Sinu nimi</label><input id="nameIn" maxlength="20" autocomplete="nickname" placeholder="Näiteks Mari" value="' + esc(draft || me.name || '') + '" required><button class="pri">Astu kohtusaali</button></form>' +
    (offline.length ? '<p class="lbl">Eemal olevad mängijad</p><div class="chips">' + offline.map(p => '<button class="chip" style="width:auto" data-act="claim" data-name="' + esc(p.name) + '">' + av(p.id) + esc(p.name) + '</button>').join('') + '</div>' : '') + cardsLink() + (started ? '' : guide() + deckList()) + '</div>';
}

function vLobby() {
  const n = S.players.length;
  return '<div class="stack screen"><h1 class="big">Kohtusaal</h1><p class="lead">Kõik avavad selle lehe oma telefonis ja sisestavad oma nime. Istungi saab alustada igaüks.</p>' +
    '<p class="lbl">Kohal ' + n + ' ' + (n === 1 ? 'mängija' : 'mängijat') + (INFO ? ' · kuni ' + INFO.maxPlayers : '') + '</p>' +
    '<div class="chips">' + S.players.map(p => '<span class="chip ' + (p.online ? '' : 'off') + '">' + av(p.id) + esc(p.name) + (isMe(p.id) ? ' <span class="muted">(sina)</span>' : '') + (!p.online && !isMe(p.id) ? '<button class="ghost" data-act="kick" data-id="' + esc(p.id) + '" aria-label="Eemalda ' + esc(p.name) + '">Eemalda</button>' : '') + '</span>').join('') + '</div>' +
    '<button class="pri" data-act="start">Alusta istungit</button>' +
    (n < 3 ? '<p class="muted center">' + (n === 1 ? 'Üksi saab mängu proovida.' : 'Kahekesi saab proovida.') + ' Kõige parem on mängida vähemalt kolmekesi.</p>' : '') +
    '<button class="ghost" data-act="leave" style="justify-self:center">Lahku kohtusaalist</button>' + cardsLink() + guide() + deckList() + '</div>';
}

const GUIDE = [
  ['Seadistus', 'Iga mängija seab kaks liugurit: hullus ja pikkus. Arvesse läheb kõigi valikute mediaan. Lisaks hääletate ülesandepaketi üle.'],
  ['Süüdistus', 'Kohtunik loeb küsimuse ette ja kõik hääletavad salaja, kellele see kõige paremini sobib. Enda poolt hääletada ei saa.'],
  ['Ütlus', 'Süüdistatav räägib kõigepealt 20 sekundit, miks teised arvavad, et see on just tema. Seejärel on tal 20 sekundit enda kaitseks.'],
  ['Žürii', 'Kõik teised vastavad: kas see veenis? Kui enamus ei veennud, saab süüdistatav ülesande. Kui enamus veenus või hääled jäid võrdseks, on ta õige ja temast saab järgmine kohtunik.'],
  ['Vastasseis', 'Kui mitu mängijat saab sama palju hääli, räägib igaüks 15 sekundit oma kaitseks ja kõik valivad, kes on süüdi.'],
  ['Ülemkohus', 'Mustal kaardil (hullusaste 7–10) vastab süüdistatav ausalt jah või ei ja põhjendab. Kui teda süüdi mõistetakse, on ülesanne topelt hullem.'],
  ['Aukaart', 'Positiivne küsimus. Enim hääli saanud mängija on austatud. Ütlust ega ülesannet pole ja temast saab järgmine kohtunik.'],
  ['Vaikimisõigus', 'Iga mängija saab ühe korra kaardi vahele jätta: ei ütlust ega ülesannet.'],
  ['Lõpp', 'Selguvad Õhtu Süüdlane, Kõige veenvam ja Õhtu au.'],
];
let DECK = null;
fetch('/cards.json', { cache: 'no-cache' }).then(r => r.json()).then(d => { DECK = d; if (S && (!ME || S.phase === 'lobby')) render(); }).catch(() => {});
const CAT_NOTE = { m: 'Mida keegi möödunud aastal tegi.', u: 'Kes mida uuel aastal teeb.', s: 'Siin ja praegu, sellel peol.', y: 'Hullusaste 7–10. Tulevad mängu, kui hulluse liugur on vähemalt 7.', a: 'Kiitus rünnakute vahel. Austatu ei saa ülesannet.', e: 'Muudavad ühe kaardi reegleid.' };
function deckList() {
  if (!DECK) return '';
  const groups = Object.keys(DECK.cats).map(k => [k, DECK.cards.filter(x => x.cat === k)]).filter(g => g[1].length);
  return '<section class="deck"><h2>Kõik kaardid</h2><p class="muted">Pakis on ' + DECK.cards.length + ' kaarti. Mäng valib nende seast hulluse ja pikkuse järgi sobivad. Hullusaste tõuseb lainetena. <a href="/kaardid">Ava kaardid eraldi lehel</a>.</p>' +
    groups.map(([k, list]) => '<div class="dgroup"><h3>' + esc(DECK.cats[k]) + ' <span>' + list.length + '</span></h3><p class="muted">' + CAT_NOTE[k] + '</p><ol>' +
      list.map(x => '<li class="dc ' + k + '">' + (x.title ? '<b>' + esc(x.title) + '</b>' : '') + '<span class="dq">' + esc(x.q) + '</span>' + (k === 'e' || k === 'a' ? '' : '<span class="dh">' + heat(x.heat) + '<em>' + x.heat + '/10</em></span>') + '</li>').join('') + '</ol></div>').join('') + '</section>';
}

const guide = () => '<section class="guide"><h2>Kuidas istung käib</h2><ol>' + GUIDE.map(g => '<li><b>' + g[0] + '</b><span>' + g[1] + '</span></li>').join('') + '</ol></section>';

const dur = m => { const h = Math.floor(m / 60), r = m % 60; return (h ? h + ' h' : '') + (h && r ? ' ' : '') + (r ? r + ' min' : ''); };
const level = h => (INFO?.levels || []).find(l => h <= l.to) || { name: '', note: '' };

function vConst() {
  const pk = INFO?.packages || [], cv = ME.cv || { heat: 6, len: 90 }, pv = S.preview, lv = level(cv.heat);
  const ready = S.voted.length, all = ready + S.waiting.length;
  return '<div class="stack screen"><p class="lbl">Istungi algus</p><h1 class="big">Põhiseadus</h1><p class="lead">Sea kaks liugurit ja vali ülesandepakett. Arvesse läheb kõigi valikute mediaan.</p>' +
    '<div class="slide"><div class="sh"><span>Hullus</span><b id="hVal">' + cv.heat + '</b></div><input type="range" min="1" max="10" step="1" value="' + cv.heat + '" data-cs="heat" aria-label="Hullus 1 kuni 10"><div class="sn"><b id="hName">' + esc(lv.name) + '</b> <span id="hNote">' + esc(lv.note) + '</span></div></div>' +
    '<div class="slide"><div class="sh"><span>Pikkus</span><b id="lVal">' + dur(cv.len) + '</b></div><input type="range" min="30" max="150" step="15" value="' + cv.len + '" data-cs="len" aria-label="Pikkus 30 kuni 150 minutit"><div class="sn"><span>30 min</span><span>2 h 30 min</span></div></div>' +
    (pv ? '<div class="pv"><span class="lbl">Kohus valib</span><b>' + pv.cards + ' kaarti · hullus kuni ' + pv.heat + ' · umbes ' + dur(pv.minutes) + '</b>' + (pv.short ? '<span>Selle hullusega on kaarte vähem, kui valitud aeg nõuaks.</span>' : '') + '</div>' : '') +
    '<h2 class="sub">Ülesandepakett</h2><p class="muted" style="font-size:14px">Ükski ülesanne ei jäta jälge: ei sõnumeid, postitusi ega joomist. Kõik tehakse kohe ära.</p><div class="pk">' + pk.map(p => '<button data-act="pkg" data-key="' + p.key + '" class="' + (cv.pkg === p.key ? 'sel' : '') + '"><b>' + esc(p.name) + '</b><small>' + esc(p.theme) + ' ' + p.count + ' ülesannet ja ' + p.hardCount + ' topelt hullemat.</small><ul>' + p.sample.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></button>').join('') + '</div>' +
    '<button class="pri" data-act="ready" ' + (cv.pkg ? '' : 'disabled') + '>' + (cv.ready ? 'Valmis ✓ Ootame teisi' : cv.pkg ? 'Olen valmis' : 'Vali kõigepealt pakett') + '</button>' +
    progress('Valmis', 90000).replace('vastanud', 'valmis') + '</div>';
}

function vWrite() {
  const mine = isMe(S.judge);
  return '<div class="stack screen">' + caseSheet() +
    (mine ? '<form id="qForm" class="stack"><label class="lbl" for="qIn">Sinu küsimus seltskonnale</label><input id="qIn" maxlength="140" placeholder="Kes meist …?" value="' + esc(qDraft) + '" autocomplete="off"><button class="pri">Esita küsimus</button></form>'
      : judgeLine('Kohtunik <b>' + nm(S.judge) + '</b> kirjutab küsimust…')) + timerBar(60000) + '</div>';
}

function vVote() {
  const c = S.card, ids = S.players.map(p => p.id);
  let top = caseSheet();
  if (c.kind === 'confession' && S.sub) top += '<div class="pen info"><span class="lbl">Tunnistuse tulemus</span><span><b>' + S.sub.yes + '</b> mängijat ' + S.sub.total + ' vastanust ütles jah.</span></div>';
  const ex = solo() ? null : ME.id;
  if (S.mod === 'judge') {
    return '<div class="stack screen">' + top + judgeLine('Kohtunik <b>' + nm(S.judge) + '</b> otsustab sel kaardil üksi.') +
      (isMe(S.judge) ? '<p class="lbl">Vali süüdistatav ja põhjenda valjult oma valikut</p>' + voteGrid(ids, ME.vote, 'vote', ex) : '<p class="muted center">Ootame kohtuniku otsust…</p>') + timerBar() + '</div>';
  }
  const label = S.honor ? (ME.vote ? 'Hääl on antud. Kuni kõik on vastanud, võid seda muuta.' : 'Kellele kuulub au?') : (ME.vote ? 'Hääl on antud. Kuni kõik on vastanud, võid seda muuta.' : S.mod === 'reverse' ? 'Kes on süüdi? Seekord saab süüdistatavaks see, kes saab kõige vähem hääli.' : 'Kes on süüdi?');
  return '<div class="stack screen">' + top + judgeLine(isMe(S.judge) ? '<b>Sina oled kohtunik.</b> Loe küsimus valjult ette.' : 'Kohtunik <b>' + nm(S.judge) + '</b> loeb küsimuse ette.') +
    '<p class="lbl">' + label + '</p>' + voteGrid(ids, ME.vote, 'vote', ex) + progress('Hääletus') + '</div>';
}

function vConfess() {
  return '<div class="stack screen">' + caseSheet() +
    '<div class="pen"><span class="lbl">Salajane tunnistus</span><span>„' + esc(S.card.st) + '“</span><span style="font-size:15px;font-weight:500;color:var(--mute)">Sinu vastust ei näe keegi. Äpp näitab ainult jah-vastuste arvu.</span></div>' +
    '<div class="grid yn"><button data-act="confess" data-v="1" class="' + (ME.vote === true ? 'sel' : '') + '">Jah</button><button data-act="confess" data-v="0" class="' + (ME.vote === false ? 'sel' : '') + '">Ei</button></div>' + progress('Tunnistus') + '</div>';
}

function vFaceoff() {
  const { cands, stage } = S.sub;
  const head = '<section class="face"><div class="doc">VASTASSEIS · ' + String(S.pos + 1).padStart(2, '0') + '/' + S.total + '</div><div class="vs">' + cands.map(id => '<div>' + av(id, true) + '<b>' + nm(id) + '</b></div>').join('<span>vs</span>') + '</div>' + qLine() + '</section>';
  if (stage === 'talk') {
    return '<div class="stack screen">' + head +
      '<div class="file center"><p class="lbl">Hääled jagunesid võrdselt</p><div class="timerbig"><span data-sec="' + S.deadline + '">15</span></div><p class="muted">Igaüks räägib 15 sekundit oma kaitseks, kokku ' + cands.length * 15 + ' sekundit. Alustab ' + nm(cands[0]) + '.</p></div>' +
      (cands.some(isMe) ? '<button class="pri" data-act="done">Rääkisime ära</button>' : '') + timerBar(15000 * cands.length) + '</div>';
  }
  const mineIn = cands.some(isMe);
  return '<div class="stack screen">' + head + '<p class="lbl">Kes on süüdi?</p>' + voteGrid(cands, ME.vote, 'fvote', mineIn && cands.length > 1 && !solo() ? ME.id : null) + progress('Žürii', 30000) + '</div>';
}

function vPartner() {
  const ids = S.players.map(p => p.id);
  return '<div class="stack screen">' + accusedHead() + (isMe(S.accused) ? '<p class="lbl">Vali endale kaasosaline</p>' + voteGrid(ids, null, 'pick', S.accused) + silenceBtn() : '<p class="muted center">' + nm(S.accused) + ' valib endale kaasosalist…</p>') + timerBar(25000) + '</div>';
}

function accusedHead() {
  return '<section class="verdict acc"><div class="doc">SÜÜDISTUS · ' + String(S.pos + 1).padStart(2, '0') + '/' + S.total + '</div>' +
    '<div class="who">' + av(S.accused, true) + '<h2>' + nm(S.accused) + (S.partner ? '<small> ja ' + nm(S.partner) + '</small>' : '') + '</h2></div>' + qLine() + '</section>';
}

const silenceBtn = () => {
  const p = P(ME.id);
  return '<button class="sec" data-act="silence" ' + (p?.silence ? '' : 'disabled') + '>' + (p?.silence ? 'Kasutan vaikimisõigust (1 kord)' : 'Vaikimisõigus on kasutatud') + '</button>';
};

function vTestimony() {
  const part = S.sub.part, mine = isMe(S.accused) || isMe(S.partner);
  const who = S.partner ? nm(S.accused) + ' ja ' + nm(S.partner) : nm(S.accused);
  const P1 = S.supreme ? ['Aus vastus', 'Vasta ausalt jah või ei: kas see küsimus käib sinu kohta?'] : ['Miks mind süüdistatakse?', 'Arva ise, miks teised just sind valisid.'];
  const P2 = S.supreme ? ['Põhjendus', 'Põhjenda oma vastust. Kohus kuulab.'] : ['Minu kaitse', 'Esita endale kaitseargument.'];
  const [t, hint] = part === 1 ? P1 : P2;
  return '<div class="stack screen">' + accusedHead() +
    '<div class="file center testi"><div class="steps"><span class="' + (part === 1 ? 'on' : 'done') + '">1</span><i></i><span class="' + (part === 2 ? 'on' : '') + '">2</span></div><p class="lbl">Ütlus · osa ' + part + '/2</p><h2>' + t + '</h2><div class="timerbig"><span data-sec="' + S.deadline + '">20</span></div><p class="muted">' + (mine ? hint : 'Räägib ' + who + '. Kuulake hoolega, pärast otsustate.') + '</p></div>' +
    (mine ? '<button class="pri" data-act="done">' + (part === 1 ? 'Edasi kaitse juurde' : 'Lõpetasin') + '</button>' + (isMe(S.accused) && part === 1 ? silenceBtn() : '') : '') + timerBar(20000) + '</div>';
}

function vJury() {
  const juror = S.voted.includes(ME.id) || S.waiting.includes(ME.id);
  return '<div class="stack screen">' + accusedHead() +
    '<div class="pen info"><span class="lbl">Žürii</span><span>Kas ' + (S.partner ? nm(S.accused) + ' ja ' + nm(S.partner) + ' ütlus' : nm(S.accused) + ' ütlus') + ' veenis sind?</span></div>' +
    (juror ? '<div class="grid yn"><button data-act="jury" data-v="1" class="' + (ME.vote === true ? 'sel' : '') + '">Veenis</button><button data-act="jury" data-v="0" class="' + (ME.vote === false ? 'sel' : '') + '">Ei veennud</button></div>' : '<p class="muted center">Žürii otsustab…</p>') +
    progress('Žürii', 30000) + '</div>';
}

function reel(v) {
  const start = fx[S.pos + ':verdict'] || now();
  const el = now() - start;
  if (!MOTION || !v.reel || el >= SPIN_MS) return null;
  setTimeout(render, SPIN_MS - el + 30);
  const items = v.reel.concat(v.reel, v.reel);
  return '<div class="reel ' + (v.hard ? 'hard' : '') + '" aria-label="Ülesannet loositakse"><span class="lbl">' + (v.hard ? 'Loosin topelt hullemat ülesannet…' : 'Loosin ülesannet…') + '</span><div class="win"><div class="strip" style="--n:' + (items.length - 1) + ';animation-delay:-' + el + 'ms">' + items.map(x => '<div>' + esc(x) + '</div>').join('') + '</div></div></div>';
}

function vVerdict() {
  const v = S.verdict;
  const free = v.result !== 'guilty';
  const stamp = v.result === 'guilty' ? 'SÜÜDI' : v.result === 'free' ? 'ÕIGE' : 'VAIKIB';
  const max = Math.max(1, ...v.tally.map(t => t.n));
  const detail = v.jury ? '<p class="cq">Žürii: ' + v.jury.no + ' ei veennud, ' + v.jury.yes + ' veenis.</p>'
    : v.face ? '<p class="cq">Vastasseis: ' + v.face.counts.map(x => nm(x.id) + ' ' + x.n).join(', ') + (v.face.lot ? '. Hääled jäid jälle võrdseks, otsustas liisk.' : '.') + '</p>' : '';
  let body = '';
  if (v.result === 'guilty') {
    body = reel(v) || '<div class="pen ' + (v.hard ? 'hard' : '') + ' land"><span class="lbl">' + (v.hard ? 'Topelt hullem ülesanne · Ülemkohus' : 'Kohtu ülesanne') + (v.partner ? ' · koos: ' + nm(v.partner) : '') + '</span><span>' + esc(v.task) + '</span></div>';
  } else if (v.result === 'free') {
    body = '<div class="pen"><span class="lbl">Õigeks mõistetud</span><span>Ütlus veenis kohut. ' + nm(v.guilty) + ' on järgmise kaardi kohtunik.</span></div>';
  } else body = '<div class="pen"><span class="lbl">Vaikimisõigus</span><span>' + nm(v.guilty) + ' kasutas vaikimisõigust. Seekord ei ütlust ega ülesannet.</span></div>';
  const spinning = v.result === 'guilty' && body.includes('class="reel');
  return '<div class="stack screen"><section class="verdict ' + (free ? 'free' : '') + '"><div class="doc">KOHTUOTSUS · ' + String(S.pos + 1).padStart(2, '0') + '/' + S.total + '</div>' + (spinning ? '' : '<div class="stamp">' + stamp + '</div>') +
    '<div class="who">' + av(v.guilty, true) + '<h2>' + nm(v.guilty) + (v.partner ? '<small> ja ' + nm(v.partner) + '</small>' : '') + '</h2></div>' + qLine().replace('cq2', 'cq') + detail +
    (v.tally.length ? '<div class="tally">' + v.tally.map(t => '<div><span>' + nm(t.id) + '</span><span class="b" style="width:' + (t.n / max) * 100 + '%"></span><b>' + t.n + '</b></div>').join('') + '</div>' : '') + '</section>' +
    body + (spinning ? '' : '<button class="pri" data-act="next">' + (v.result === 'guilty' ? 'Ülesanne on tehtud. Järgmine kaart' : 'Järgmine kaart') + '</button>') + '</div>';
}

function vHonor() {
  const v = S.verdict, max = Math.max(1, ...v.tally.map(t => t.n));
  return '<div class="stack screen"><section class="honor"><div class="doc">AUAVALDUS · ' + String(S.pos + 1).padStart(2, '0') + '/' + S.total + '</div><div class="stamp">AU</div>' +
    '<div class="who">' + v.honored.map(id => av(id, true)).join('') + '</div><h2>' + names(v.honored) + '</h2>' + qLine().replace('cq2', 'cq') +
    '<div class="tally">' + v.tally.map(t => '<div><span>' + nm(t.id) + '</span><span class="b" style="width:' + (t.n / max) * 100 + '%"></span><b>' + t.n + '</b></div>').join('') + '</div></section>' +
    '<div class="pen info"><span class="lbl">Sõna on vaba</span><span>Kes hääletas, võib soovi korral öelda ühe lause, miks just ' + (v.honored.length > 1 ? 'nemad' : nm(v.honored[0])) + '.</span></div>' +
    '<button class="pri" data-act="next">Aitäh! Järgmine kaart</button></div>';
}

function vCross() {
  const { asker, target } = S.sub, ids = S.players.map(p => p.id);
  const askerOff = !P(asker)?.online;
  return '<div class="stack screen">' + caseSheet() +
    (target || solo() ? '<div class="pen info"><span class="lbl">Ristküsitlus</span><span>' + (solo() ? 'Üksi mängides ristküsitlust ei toimu.' : '<b>' + nm(asker) + '</b> esitab mängijale <b>' + nm(target) + '</b> ühe küsimuse. Vastus peab olema aus.') + '</span></div><button class="pri" data-act="next">' + (solo() ? 'Järgmine kaart' : 'Vastatud, järgmine kaart') + '</button>'
      : isMe(asker) ? '<p class="lbl">Vali mängija, kellelt küsid</p>' + voteGrid(ids, null, 'pick', asker) : '<p class="muted center">' + nm(asker) + ' valib, keda ristküsitleda…</p>' + (askerOff ? '<button class="sec" data-act="next">' + nm(asker) + ' on eemal. Jäta vahele</button>' : '')) + '</div>';
}

function board(list) {
  return '<div class="file board"><h3>Tulemused</h3><div class="bh"><span></span><span></span><span>süüdi</span><span>õige</span><span>au</span></div>' + list.map(p => '<div>' + av(p.id) + '<span class="nm">' + esc(p.name) + (p.online ? '' : ' <span class="muted">(eemal)</span>') + '</span><b>' + p.conv + '</b><b>' + p.acq + '</b><b>' + p.honor + '</b></div>').join('') + '</div>';
}

function title(label, key, unit, note) {
  const list = S.players.slice().sort((a, b) => b[key] - a[key]);
  const top = list[0];
  if (!top || !top[key]) return '';
  const all = list.filter(p => p[key] === top[key]);
  return '<div class="award"><div class="who">' + all.map(p => av(p.id)).join('') + '</div><div><span class="lbl">' + label + '</span><b>' + names(all.map(p => p.id)) + '</b><small>' + top[key] + ' ' + unit + '. ' + note + '</small></div></div>';
}

function vEnd() {
  const b = S.players.slice().sort((a, c) => c.conv - a.conv || c.acq - a.acq);
  const top = b[0];
  return '<div class="stack screen"><p class="lbl">Istung on lõppenud</p>' +
    '<section class="winner">' + (top ? av(top.id, true) : '') + '<p class="lbl" style="color:#6b4e00">Õhtu Süüdlane</p><h2>' + esc(top?.name || '–') + '</h2><p>' + (top ? top.conv + ' süüdimõistmist. Õhtu Süüdlane peab lühikese lõpukõne.' : '') + '</p></section>' +
    title('Kõige veenvam', 'acq', 'korda õigeks mõistetud', 'Selle inimese juttu tasub uskuda.') +
    title('Õhtu au', 'honor', 'auavaldust', 'Seltskond on sulle tänulik.') +
    board(b) + '<button class="pri" data-act="reset">Alusta uut istungit</button></div>';
}

function myFile() {
  if (!ME || ['lobby', 'const', 'end'].includes(S.phase)) return '';
  const p = P(ME.id) || {};
  const ch = S.charter;
  return '<div class="file" style="margin-top:26px"><h3>Minu toimik</h3>' +
    '<div class="row"><span>Süüdi mõistetud</span><b>' + (p.conv || 0) + '</b></div><div class="row"><span>Õigeks mõistetud</span><b>' + (p.acq || 0) + '</b></div><div class="row"><span>Auavaldusi</span><b>' + (p.honor || 0) + '</b></div><div class="row"><span>Vaikimisõigus</span><b>' + (p.silence ? 'alles' : 'kasutatud') + '</b></div>' +
    (ch ? '<p class="muted" style="font-size:14px;margin-top:6px">Põhiseadus: hullus kuni ' + ch.heat + ', ' + ch.cards + ' kaarti, umbes ' + dur(ch.minutes) + ', pakett ' + esc((INFO?.packages || []).find(x => x.key === ch.pkg)?.name || '') + '.</p>' : '') + '</div>' +
    '<div style="margin-top:12px">' + board(S.players.slice().sort((a, b) => b.conv - a.conv)) + '</div>';
}

const VIEWS = { lobby: vLobby, const: vConst, write: vWrite, vote: vVote, confess: vConfess, faceoff: vFaceoff, partner: vPartner, testimony: vTestimony, jury: vJury, verdict: vVerdict, honor: vHonor, cross: vCross, end: vEnd };

let dragging = false, pending = false;
document.addEventListener('pointerdown', e => { if (e.target.matches?.('input[type=range]')) dragging = true; });
const endDrag = () => { if (dragging) { dragging = false; if (pending) { pending = false; render(); } } };
document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);

function render() {
  if (!S) return;
  if (dragging) { pending = true; return; } // ära sega liuguri lohistamist
  const ae = document.activeElement;
  if (!ME && ae && ae.id === 'nameIn' && $('#joinForm')) return; // ära sega nime sisestamist
  if (ae && ae.id === 'qIn' && S.phase === 'write' && $('#qForm')) return; // ära sega küsimuse kirjutamist
  const inp = $('#nameIn'); if (inp) draft = inp.value;
  $('#who').innerHTML = ME ? '<b>' + esc(P(ME.id)?.name || '') + '</b>' + (S.pos >= 0 && S.phase !== 'end' && S.total ? '<span class="pos">kaart ' + (S.pos + 1) + '/' + S.total + '</span>' : '') : '';
  $('#muteBtn').textContent = me.mute ? 'Heli väljas' : 'Heli';
  $('#muteBtn').setAttribute('aria-pressed', me.mute ? 'true' : 'false');
  effects();
  const html = !ME ? vJoin() : (VIEWS[S.phase] || vLobby)() + myFile();
  $('#app').innerHTML = html;
  const f = $('#joinForm');
  if (f) f.onsubmit = e => { e.preventDefault(); const n = $('#nameIn').value.trim(); if (!n) return; me.name = n; save(me); send({ t: 'join', name: n }); };
  const qf = $('#qForm');
  if (qf) {
    $('#qIn').oninput = e => { qDraft = e.target.value; };
    qf.onsubmit = e => { e.preventDefault(); const q = $('#qIn').value.trim(); if (q.length < 5) return toast('Kirjuta küsimus, mis on vähemalt paar sõna pikk.'); qDraft = ''; $('#qIn').blur(); send({ t: 'write', q }); };
  }
  document.querySelectorAll('input[data-cs]').forEach(r => {
    r.oninput = () => {
      const v = +r.value;
      if (r.dataset.cs === 'heat') { const l = level(v); $('#hVal').textContent = v; $('#hName').textContent = l.name; $('#hNote').textContent = l.note; }
      else $('#lVal').textContent = dur(v);
    };
    r.onchange = () => send({ t: 'cset', [r.dataset.cs]: +r.value });
  });
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const a = b.dataset.act, id = b.dataset.id;
  if (a === 'start') return ask('Kas kõik on kohal?', 'Pärast istungi algust uued mängijad liituda ei saa. Ära alusta enne, kui kõik on oma nimega kohtusaalis.', 'Jah, alusta istungit', () => send({ t: 'start' }));
  if (a === 'leave') return send({ t: 'leave' });
  if (a === 'kick') return send({ t: 'kick', target: id });
  if (a === 'claim') { me.name = b.dataset.name; save(me); return send({ t: 'join', name: b.dataset.name }); }
  if (a === 'pkg') return send({ t: 'cset', pkg: b.dataset.key });
  if (a === 'ready') return send({ t: 'cset', ready: !ME.cv?.ready });
  if (a === 'vote') return send({ t: 'vote', target: id });
  if (a === 'fvote') return send({ t: 'fvote', target: id });
  if (a === 'pick') return send({ t: 'pick', target: id });
  if (a === 'confess') return send({ t: 'confess', v: b.dataset.v === '1' });
  if (a === 'jury') return send({ t: 'jury', v: b.dataset.v === '1' });
  if (a === 'done') return send({ t: 'done' });
  if (a === 'silence') return ask('Kasutad vaikimisõigust?', 'Selle kaardi puhul ei pea sa midagi ütlema ega ülesannet tegema. Vaikimisõigust saab kasutada istungi jooksul ainult ühe korra.', 'Jah, kasutan', () => send({ t: 'silence' }));
  if (a === 'next') return send({ t: 'next', pos: S.pos });
  if (a === 'reset') return send({ t: 'reset' });
});

$('#menuBtn').onclick = () => $('#rules').showModal();
$('#muteBtn').onclick = () => { me.mute = !me.mute; save(me); if (!me.mute) { audio(); gavel(1); } render(); };
$('#rulesClose').onclick = () => $('#rules').close();
$('#endGame').onclick = () => { $('#rules').close(); ask('Lõpetad istungi?', 'Praegune istung lõpeb kõigi jaoks ja kõik naasevad kohtusaali. Seisu ei saa taastada.', 'Lõpeta istung', () => send({ t: 'reset', force: true })); };

connect();
}
