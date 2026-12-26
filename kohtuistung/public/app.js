{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'kohtuistung';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const save = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };

let me = load();          // { id, name, seen }
let S = null, ME = null, INFO = null, off = 0, ws = null, draft = '';

// ---------- ühendus ----------
function connect() {
  ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
  ws.onopen = () => { $('#conn').hidden = true; send(me.id ? { t: 'join', id: me.id, name: me.name } : { t: 'peek' }); };
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.t === 'you') { me = { ...me, id: m.id, name: m.name }; save(me); }
    else if (m.t === 'forget') { me = { seen: me.seen }; save(me); ME = null; render(); }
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

const heat = n => '<span class="heat" aria-label="Hullusaste ' + n + ' kümnest">' + Array.from({ length: 10 }, (_, i) => '<i class="' + (i < n ? 'on' + (i >= 6 ? ' h3' : i >= 3 ? ' h2' : '') : '') + '"></i>').join('') + '</span>';
const caseNo = () => 'Kohtuasi ' + String(S.pos + 1).padStart(2, '0') + '/' + S.total;

function caseSheet(extraQ) {
  const c = S.card;
  if (!c) return '';
  if (c.kind) return '<section class="case e"><div class="head"><span>' + caseNo() + '</span><span class="tag">Erikaart</span></div><div class="title">' + esc(c.title) + '</div><div class="q">' + esc(c.q) + '</div>' + (extraQ ? '<div class="q2">' + esc(extraQ) + '</div>' : '') + '</section>';
  return '<section class="case ' + (c.cat === 'y' ? 'y' : '') + '"><div class="head"><span>' + caseNo() + '</span><span class="tag">' + esc(c.catName) + '</span></div><div class="q">' + esc(c.q) + '</div><div class="foot">' + heat(c.heat) + '<span>' + c.heat + '/10</span></div></section>';
}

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

const progress = label => '<div class="prog"><span>' + label + '</span><span>' + S.voted.length + ' / ' + S.online + ' vastanud</span></div>' + timerBar();

function voteGrid(ids, chosen, act, exclude) {
  return '<div class="grid">' + ids.filter(id => id !== exclude).map(id => {
    const p = P(id);
    const sub = isMe(id) ? 'sina' : p.online ? '' : 'eemal';
    return '<button data-act="' + act + '" data-id="' + esc(id) + '" class="' + (chosen === id ? 'sel' : '') + '">' + av(id) + '<span class="nm">' + esc(p.name) + (sub ? '<span class="off">' + sub + '</span>' : '') + '</span></button>';
  }).join('') + '</div>';
}

// ---------- vaated ----------
function vJoin() {
  const started = S && S.phase !== 'lobby';
  const offline = started ? S.players.filter(p => !p.online) : [];
  return '<div class="stack screen"><div class="hero">' + document.querySelector('.bar .emb').outerHTML + '<h1 class="big">Kohus <em>kogunes.</em></h1><p class="lead">' + (started ? 'Istung juba käib. Kui telefon sulgus, sisesta sama nimi ja saad oma koha tagasi.' : 'Sisesta oma nimi ja astu kohtusaali. Kui kõik on kohal, saab igaüks istungi alustada.') + '</p></div>' +
    '<form id="joinForm" class="stack"><label class="lbl" for="nameIn">Sinu nimi</label><input id="nameIn" maxlength="20" autocomplete="nickname" placeholder="Näiteks Mari" value="' + esc(draft || me.name || '') + '" required><button class="pri">Astu kohtusaali</button></form>' +
    (offline.length ? '<p class="lbl">Eemal olevad mängijad</p><div class="chips">' + offline.map(p => '<button class="chip" style="width:auto" data-act="claim" data-name="' + esc(p.name) + '">' + av(p.id) + esc(p.name) + '</button>').join('') + '</div>' : '') + (started ? '' : guide() + deckList()) + '</div>';
}

function vLobby() {
  const n = S.players.length;
  return '<div class="stack screen"><h1 class="big">Kohtusaal</h1><p class="lead">Kõik avavad selle lehe oma telefonis ja sisestavad oma nime. Istungi saab alustada igaüks.</p>' +
    '<p class="lbl">Kohal ' + n + ' ' + (n === 1 ? 'mängija' : 'mängijat') + '</p>' +
    '<div class="chips">' + S.players.map(p => '<span class="chip ' + (p.online ? '' : 'off') + '">' + av(p.id) + esc(p.name) + (isMe(p.id) ? ' <span class="muted">(sina)</span>' : '') + (!p.online && !isMe(p.id) ? '<button class="ghost" data-act="kick" data-id="' + esc(p.id) + '" aria-label="Eemalda ' + esc(p.name) + '">Eemalda</button>' : '') + '</span>').join('') + '</div>' +
    '<button class="pri" data-act="start">Alusta istungit</button>' +
    (n === 1 ? '<p class="muted center">Üksi saab mängu proovida. Peol oota, kuni kõik on kohal.</p>' : '') +
    '<button class="ghost" data-act="leave" style="justify-self:center">Lahku kohtusaalist</button>' + guide() + deckList() + '</div>';
}

const GUIDE = [
  ['Põhiseadus', 'Istungi alguses hääletate mängu pikkuse ja karistuspaketi üle. Täismäng kestab umbes 2 tundi, lühem mäng umbes poolteist.'],
  ['Kohtuasi', 'Ekraanile tuleb küsimus. Erapooletu kohtunik loeb selle valjult ette. Kohtunikuks valib äpp mängija, keda see teema seni kõige vähem puudutanud on.'],
  ['Hääletus', 'Igaüks valib oma telefonis, kes on süüdi. Endale võib ka hääletada. Hääled on salajased, näha on ainult häälte arv. Aega on 45 sekundit.'],
  ['Kohtuotsus', 'Enim hääli saanu on süüdi ja saab paketist karistuse. Viigi korral otsustab kohtunik.'],
  ['Ülemkohus', 'Mustad kaardid on kõige julgemad. Süüdlane annab ülekuulamise (jah või ei ja 30 sekundit põhjendust) või võtab topelt hullema karistuse.'],
  ['Pääsemine', 'Süüdlane võib esitada tõendi, pidada 30-sekundilise kaitsekõne või kasutada oma ainsa amnestia. Kui kaitsekõne kukub läbi, tuleb topelt hullem karistus.'],
  ['Paljastus', 'Ülemkohtu kaardil või kolmanda süüdimõistmise eest saab paljastuse, kokku kuni kaks. Sellega näitad kõigile, kes sinu poolt hääletasid.'],
  ['Lõpp', 'Kõige rohkem kordi süüdi mõistetu on Õhtu Süüdlane.']
];
let DECK = null;
fetch('/cards.json').then(r => r.json()).then(d => { DECK = d; if (S && (!ME || S.phase === 'lobby')) render(); }).catch(() => {});
const CAT_NOTE = { m: 'Mida keegi möödunud aastal tegi.', u: 'Kes mida uuel aastal teeb.', s: 'Siin ja praegu, sellel peol.', y: 'Hullusaste 7–10. Karistuseks ülekuulamine või topelt hullem karistus.', e: 'Muudavad ühe kaardi reegleid.' };
function deckList() {
  if (!DECK) return '';
  const groups = Object.keys(DECK.cats).map(k => [k, DECK.cards.filter(x => x.cat === k)]).filter(g => g[1].length);
  let n = 0;
  return '<section class="deck"><h2>Kõik kaardid</h2><p class="muted">Pakis on ' + DECK.cards.length + ' kaarti. Mängus tulevad need segatult, hullusaste tõuseb lainetena.</p>' +
    groups.map(([k, list]) => '<div class="dgroup"><h3>' + esc(DECK.cats[k]) + ' <span>' + list.length + '</span></h3><p class="muted">' + CAT_NOTE[k] + '</p><ol>' +
      list.map(x => (n++, '<li class="dc ' + k + '">' + (x.title ? '<b>' + esc(x.title) + '</b>' : '') + '<span class="dq">' + esc(x.q) + '</span>' + (k === 'e' ? '' : '<span class="dh">' + heat(x.heat) + '<em>' + x.heat + '/10</em></span>') + '</li>')).join('') + '</ol></div>').join('') + '</section>';
}

const guide = () => '<section class="guide"><h2>Kuidas istung käib</h2><ol>' + GUIDE.map(g => '<li><b>' + g[0] + '</b><span>' + g[1] + '</span></li>').join('') + '</ol></section>';

const dur = m => { const h = Math.floor(m / 60), r = m % 60; return 'umbes ' + (h ? h + ' h' : '') + (h && r ? ' ' : '') + (r ? r + ' min' : ''); };
const LEN_NOTE = { full: 'Kõik kaardid, ka kõige süütumad soojendused.', short: 'Kõige süütumad kaardid on välja jäetud, hullud on alles. Tempo on kiirem.' };
function lenPick() {
  const ls = INFO?.lengths || [];
  return '<h2 class="sub">Istungi pikkus</h2><div class="grid lens">' + ls.map(l => '<button data-act="len" data-key="' + l.key + '" class="' + (ME.len === l.key ? 'sel' : '') + '"><b>' + esc(l.name) + '</b><span class="t">' + dur(l.minutes) + '</span><span class="n">' + l.cards + ' kaarti</span><span class="d">' + LEN_NOTE[l.key] + '</span></button>').join('') + '</div>';
}

function vConst() {
  const pk = INFO?.packages || [];
  return '<div class="stack screen"><p class="lbl">Istungi algus</p><h1 class="big">Põhiseadus</h1><p class="lead">Hääletage istungi pikkus ja karistuspakett, mis kehtib terve õhtu. Mõlemas võidab enim hääli saanud valik.</p>' +
    lenPick() + '<h2 class="sub">Karistuspakett</h2>' + '<div class="pk">' + pk.map(p => '<button data-act="pkg" data-key="' + p.key + '" class="' + (ME.vote === p.key ? 'sel' : '') + '"><b>' + esc(p.name) + '</b><small>' + esc(p.theme) + ' ' + p.count + ' karistust, lisaks ' + p.hardCount + ' topelt hullemat.</small><ul>' + p.sample.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' + (p.hardSample ? '<span class="hardx"><strong>Topelt hullem:</strong> ' + esc(p.hardSample) + '</span>' : '') + '</button>').join('') + '</div>' +
    '<div class="prog"><span>Põhiseaduse hääletus</span><span>' + S.constCount + ' / ' + S.online + ' hääletanud</span></div>' + timerBar() + '</div>';
}

function vVote() {
  const c = S.card, ids = S.players.map(p => p.id);
  const confess = c.kind === 'confession';
  let top = caseSheet(confess ? c.ask : '');
  if (confess && S.sub) top += '<div class="pen info"><span class="lbl">Tunnistuse tulemus</span><span><b>' + S.sub.yes + '</b> mängijat ' + S.sub.total + ' vastanust ütles jah.</span></div>';
  const banner = S.mod === 'reverse' ? '<div class="pen info"><span class="lbl">Tagurpidi kohus</span><span>Sel kaardil mõistetakse süüdi see, kes saab kõige vähem hääli.</span></div>' : S.mod === 'accomplice' ? '<div class="pen info"><span class="lbl">Kaasosaline</span><span>Selle kaardi süüdlane valib endale kaasosalise.</span></div>' : '';
  if (S.mod === 'judge') {
    return '<div class="stack screen">' + top + judgeLine('Erapooletu kohtunik <b>' + nm(S.judge) + '</b> otsustab sel kaardil üksi.') +
      (isMe(S.judge) ? '<p class="lbl">Vali süüdlane ja põhjenda valjult oma valikut</p>' + voteGrid(ids, ME.vote, 'vote') : '<p class="muted center">Ootame kohtuniku otsust…</p>') + timerBar() + '</div>';
  }
  return '<div class="stack screen">' + top + banner + judgeLine(isMe(S.judge) ? '<b>Sina oled erapooletu kohtunik.</b> Loe küsimus valjult ette.' : 'Erapooletu kohtunik <b>' + nm(S.judge) + '</b> loeb küsimuse ette.') +
    '<p class="lbl">' + (ME.vote ? 'Hääl on antud. Kuni kõik on vastanud, võid seda muuta.' : 'Kes on süüdi?') + '</p>' + voteGrid(ids, ME.vote, 'vote') + progress('Hääletus') + '</div>';
}

function vConfess() {
  return '<div class="stack screen">' + caseSheet() +
    '<div class="pen"><span class="lbl">Salajane tunnistus</span><span>„Möödunud aastal suudlesin ma kedagi, kes on praegu siin ruumis.“</span><span style="font-size:15px;font-weight:500;color:var(--mute)">Sinu vastust ei näe keegi. Äpp näitab ainult jah-vastuste arvu.</span></div>' +
    '<div class="grid yn"><button data-act="confess" data-v="1" class="' + (ME.vote === true ? 'sel' : '') + '">Jah</button><button data-act="confess" data-v="0" class="' + (ME.vote === false ? 'sel' : '') + '">Ei</button></div>' + progress('Tunnistus') + '</div>';
}

function vTie() {
  const cands = S.sub.cands;
  return '<div class="stack screen">' + caseSheet() +
    '<div class="pen info"><span class="lbl">Viik</span><span>' + cands.map(nm).join(', ') + ' said ' + (S.sub.reverse ? 'kõige vähem' : 'võrdselt kõige rohkem') + ' hääli.</span></div>' +
    (isMe(S.judge) ? '<p class="lbl">Sina oled erapooletu kohtunik. Vali, kes on süüdi.</p>' + voteGrid(cands, null, 'pick') : judgeLine('Erapooletu kohtunik <b>' + nm(S.judge) + '</b> otsustab, kes viigis olijatest on süüdi.')) + timerBar() + '</div>';
}

function verdictHead(free) {
  const v = S.verdict, max = Math.max(1, ...v.tally.map(t => t.n));
  return '<section class="verdict ' + (free ? 'free' : '') + '"><div class="doc">KOHTUOTSUS · ' + String(S.pos + 1).padStart(2, '0') + '/' + S.total + '</div><div class="stamp">' + (free ? 'VABA' : 'SÜÜDI') + '</div>' +
    '<div class="who">' + av(v.guilty, true) + '<h2>' + nm(v.guilty) + '</h2></div>' +
    (v.partner ? '<p><b>Kaasosaline:</b> ' + nm(v.partner) + '</p>' : '') +
    '<p class="cq">' + esc(S.card?.q || '') + '</p>' +
    (v.tally.length ? '<div class="tally">' + v.tally.map(t => '<div><span>' + nm(t.id) + '</span><span class="b" style="width:' + (t.n / max) * 100 + '%"></span><b>' + t.n + '</b></div>').join('') + '</div>' : '<p class="cq">Otsuse tegi kohtunik.</p>') +
    (v.earned ? '<p class="earn">' + nm(v.guilty) + ' sai ühe paljastuse.</p>' : '') + '</section>';
}

function vPartner() {
  const v = S.verdict, ids = S.players.map(p => p.id);
  return '<div class="stack screen">' + verdictHead() + (isMe(v.guilty) ? '<p class="lbl">Vali endale kaasosaline</p>' + voteGrid(ids, null, 'pick', v.guilty) : '<p class="muted center">' + nm(v.guilty) + ' valib endale kaasosalist…</p>') + timerBar() + '</div>';
}

function vVerdict() {
  const v = S.verdict, mine = isMe(v.guilty), guiltyOn = P(v.guilty)?.online;
  const penBox = v.supreme
    ? '<div class="pen y"><span class="lbl">Ülemkohtu karistus</span><span>Ülekuulamine: vasta ausalt jah või ei, kas küsimus käib sinu kohta, ja põhjenda vähemalt 30 sekundit.</span><span style="font-size:15px;font-weight:500;color:#c9cfe2">Selle asemel võid võtta paketist ühe topelt hullema karistuse.</span></div>'
    : '<div class="pen"><span class="lbl">Määratud karistus</span><span>' + esc(v.first) + '</span></div>';
  let actions;
  if (mine) {
    actions = '<p class="lbl">Sinu valik</p><div class="stack">' +
      (v.supreme ? '<button class="pri" data-act="act" data-a="interrogate">Annan ülekuulamise</button><button data-act="act" data-a="hard">Võtan topelt hullema karistuse</button>' : '<button class="pri" data-act="act" data-a="accept">Võtan karistuse</button>') +
      '<button class="sec" data-act="act" data-a="proof">Esitan tõendi</button><button class="sec" data-act="act" data-a="defense">Pean kaitsekõne (30 s)</button>' +
      '<button class="sec" data-act="amnesty" ' + (ME.amnesty ? '' : 'disabled') + '>Kasutan amnestiat ' + (ME.amnesty ? '(1 alles)' : '(kasutatud)') + '</button></div>' +
      '<p class="muted" style="font-size:14px">Kui kaitsekõne kukub läbi, saad topelt hullema karistuse.</p>';
  } else {
    actions = '<p class="muted center">Ootame, mida ' + nm(v.guilty) + ' valib…</p>' + (guiltyOn ? '' : '<button class="sec" data-act="force">Süüdlane on eemal: kanna karistus üle</button>');
  }
  return '<div class="stack screen">' + verdictHead() + penBox + actions + '</div>';
}

function vSpeech() {
  const v = S.verdict;
  return '<div class="stack screen">' + verdictHead() +
    '<div class="file center"><p class="lbl">Kaitsekõne</p><div class="timerbig"><span data-sec="' + S.deadline + '">30</span></div><p class="muted">' + (isMe(v.guilty) ? 'Räägi! Kui oled lõpetanud, vajuta nuppu.' : nm(v.guilty) + ' peab kaitsekõnet. Kuulake hoolega, pärast hääletate.') + '</p></div>' +
    (isMe(v.guilty) ? '<button class="pri" data-act="speechDone">Lõpetasin</button>' : '') + timerBar(30000) + '</div>';
}

function vAppeal() {
  const v = S.verdict, proof = S.sub.kind === 'proof';
  return '<div class="stack screen">' + verdictHead() +
    '<div class="pen info"><span class="lbl">' + (proof ? 'Tõend' : 'Kaitsekõne') + '</span><span>' + (proof ? nm(v.guilty) + ' näitab teile pilti. Kas see läheb arvesse?' : 'Kas ' + nm(v.guilty) + ' kaitsekõne veenis sind?') + '</span></div>' +
    (isMe(v.guilty) ? '<p class="muted center">Teised hääletavad…</p>' : '<div class="grid yn"><button data-act="appeal" data-v="1" class="' + (ME.vote === true ? 'sel' : '') + '">' + (proof ? 'Arvestan' : 'Õigeks') + '</button><button data-act="appeal" data-v="0" class="' + (ME.vote === false ? 'sel' : '') + '">' + (proof ? 'Ei arvesta' : 'Süüdi') + '</button></div>') +
    progress('Hääletus') + '</div>';
}

function vPenalty() {
  const v = S.verdict;
  const free = !v.pens.length;
  const hard = v.outcome === 'raske' || v.outcome === 'kaitsekõne kukkus läbi';
  const why = { amnestia: 'Kasutas amnestiat.', tõend: 'Tõend läks arvesse.', 'õigeks': 'Kaitsekõne veenis kohut. Süüdimõistmine tühistati.' }[v.outcome] || '';
  const ap = v.appeal ? '<p class="muted">Hääletus: ' + v.appeal.yes + ' poolt, ' + v.appeal.no + ' vastu.</p>' : '';
  const note = v.outcome === 'kaitsekõne kukkus läbi' ? '<p class="muted">Kaitsekõne kukkus läbi, seepärast on karistus topelt hullem.</p>' : v.outcome === 'tõend ei läinud arvesse' ? '<p class="muted">Tõend ei läinud arvesse.</p>' : '';
  const pens = free ? '<div class="pen"><span class="lbl">Karistusest vabastatud</span><span>' + why + '</span></div>'
    : v.pens.map(x => '<div class="pen ' + (x.startsWith('Ülekuulamine') ? 'y' : hard ? 'hard' : '') + '"><span class="lbl">' + (hard ? 'Topelt hullem karistus' : x.startsWith('Ülekuulamine') ? 'Ülemkohtu karistus' : 'Karistus') + (v.partner ? ' · ka ' + nm(v.partner) : '') + '</span><span>' + esc(x) + '</span></div>').join('');
  return '<div class="stack screen">' + verdictHead(free) + ap + note + pens + '<button class="pri" data-act="next">' + (free ? 'Järgmine kaart' : 'Karistus on kantud. Järgmine kaart') + '</button></div>';
}

function vSpecial() {
  return '<div class="stack screen">' + caseSheet() + judgeLine('Erapooletu kohtunik <b>' + nm(S.judge) + '</b> loeb erikaardi ette.') + '<button class="pri" data-act="next">Selge, järgmine kaart</button></div>';
}

function vCross() {
  const { asker, target } = S.sub, ids = S.players.map(p => p.id);
  const solo = S.players.length < 2;
  return '<div class="stack screen">' + caseSheet() +
    (target || solo ? '<div class="pen info"><span class="lbl">Ristküsitlus</span><span>' + (solo ? 'Üksi mängides ristküsitlust ei toimu.' : '<b>' + nm(asker) + '</b> esitab mängijale <b>' + nm(target) + '</b> ühe küsimuse. Vastus peab olema aus.') + '</span></div><button class="pri" data-act="next">' + (solo ? 'Järgmine kaart' : 'Vastatud, järgmine kaart') + '</button>'
      : isMe(asker) ? '<p class="lbl">Vali mängija, kellelt küsid</p>' + voteGrid(ids, null, 'pick', asker) : '<p class="muted center">' + nm(asker) + ' valib, keda ristküsitleda…</p>') + '</div>';
}

function board(list) {
  return '<div class="file board"><h3>Edetabel</h3>' + list.map(p => '<div>' + av(p.id) + '<span class="nm">' + esc(p.name) + (p.online ? '' : ' <span class="muted">(eemal)</span>') + '</span><b>' + p.conv + '</b></div>').join('') + '</div>';
}

function vEnd() {
  const b = S.players.slice().sort((a, c) => c.conv - a.conv);
  const top = b[0];
  return '<div class="stack screen"><p class="lbl">Istung on lõppenud</p>' +
    '<section class="winner">' + (top ? av(top.id, true) : '') + '<p class="lbl" style="color:#6b4e00">Õhtu Süüdlane</p><h2>' + esc(top?.name || '–') + '</h2><p>' + (top ? top.conv + ' süüdimõistmist. Õhtu Süüdlane ütleb tervitusmalja.' : '') + '</p></section>' +
    board(b) + '<button class="pri" data-act="reset">Alusta uut istungit</button></div>';
}

function myFile() {
  if (!ME || ['lobby', 'const', 'end'].includes(S.phase)) return '';
  const can = S.pos >= S.revealFrom;
  const list = ME.guiltyCards.map(g => '<div class="gc"><span>' + esc(g.q) + '</span>' + (g.revealed ? '<span class="muted">Paljastatud</span>' : ME.revLeft > 0 && can ? '<button class="red" data-act="reveal" data-h="' + g.h + '">Paljasta, kes minu poolt hääletas</button>' : '') + '</div>').join('');
  return '<div class="file" style="margin-top:26px"><h3>Minu toimik</h3>' +
    '<div class="row"><span>Süüdimõistmisi</span><b>' + ME.conv + '</b></div><div class="row"><span>Amnestia</span><b>' + (ME.amnesty ? 'alles' : 'kasutatud') + '</b></div><div class="row"><span>Paljastusi</span><b>' + ME.revLeft + '</b></div>' +
    (ME.revLeft > 0 && !can ? '<p class="muted" style="font-size:14px">Paljastusi saab kasutada alates ' + (S.revealFrom + 1) + '. kaardist.</p>' : '') + list + '</div>' +
    '<div style="margin-top:12px">' + board(S.players.slice().sort((a, b) => b.conv - a.conv)) + '</div>';
}

const VIEWS = { lobby: vLobby, const: vConst, vote: vVote, confess: vConfess, tie: vTie, partner: vPartner, verdict: vVerdict, speech: vSpeech, appeal: vAppeal, penalty: vPenalty, special: vSpecial, cross: vCross, end: vEnd };

function render() {
  if (!S) return;
  if (!ME && document.activeElement && document.activeElement.id === 'nameIn' && $('#joinForm')) return; // ära sega nime sisestamist
  const inp = $('#nameIn'); if (inp) draft = inp.value;
  $('#who').innerHTML = ME ? '<b>' + esc(P(ME.id)?.name || '') + '</b>' + (S.pos >= 0 && S.phase !== 'end' ? '<span class="pos">kaart ' + (S.pos + 1) + '/' + S.total + '</span>' : '') : '';
  const html = !ME ? vJoin() : (VIEWS[S.phase] || vLobby)() + myFile();
  $('#app').innerHTML = html;
  const f = $('#joinForm');
  if (f) f.onsubmit = e => { e.preventDefault(); const n = $('#nameIn').value.trim(); if (!n) return; me.name = n; save(me); send({ t: 'join', name: n }); };
  // uued paljastused
  const seen = me.seen || 0;
  if (S.reveals.length > seen) {
    const r = S.reveals[S.reveals.length - 1];
    me.seen = S.reveals.length; save(me);
    $('#revealIn').innerHTML = `<p class="lbl">Paljastus</p><h2>${esc(r.by)} paljastab</h2><div class="revealbox"><p>${esc(r.q)}</p><p style="margin:0">Süüdi hääletasid: <b>${r.voters.length ? r.voters.map(esc).join(', ') : 'mitte keegi'}</b></p></div><button class="pri" id="revClose">Selge</button>`;
    const d = $('#revealDlg'); if (!d.open) d.showModal();
    $('#revClose').onclick = () => d.close();
  }
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const a = b.dataset.act, id = b.dataset.id;
  if (a === 'start') return ask('Kas kõik on kohal?', 'Pärast istungi algust uued mängijad liituda ei saa. Ära alusta enne, kui kõik on oma nimega kohtusaalis.', 'Jah, alusta istungit', () => send({ t: 'start' }));
  if (a === 'leave') return send({ t: 'leave' });
  if (a === 'kick') return send({ t: 'kick', target: id });
  if (a === 'claim') { me.name = b.dataset.name; save(me); return send({ t: 'join', name: b.dataset.name }); }
  if (a === 'pkg') return send({ t: 'pkg', key: b.dataset.key });
  if (a === 'len') return send({ t: 'len', key: b.dataset.key });
  if (a === 'vote') return send({ t: 'vote', target: id });
  if (a === 'pick') return send({ t: 'pick', target: id });
  if (a === 'confess') return send({ t: 'confess', v: b.dataset.v === '1' });
  if (a === 'appeal') return send({ t: 'appeal', v: b.dataset.v === '1' });
  if (a === 'act') return send({ t: 'act', a: b.dataset.a });
  if (a === 'amnesty') return ask('Kasutad amnestiat?', 'Amnestia kehtib istungi jooksul ainult ühe korra.', 'Jah, kasutan', () => send({ t: 'act', a: 'amnesty' }));
  if (a === 'speechDone') return send({ t: 'speechDone' });
  if (a === 'force') return send({ t: 'force' });
  if (a === 'next') return send({ t: 'next', pos: S.pos });
  if (a === 'reveal') return ask('Paljastad?', 'Kõik näevad, kes sinu poolt sellel kaardil hääletasid. Paljastust ei saa tagasi võtta.', 'Paljasta', () => send({ t: 'reveal', h: +b.dataset.h }));
  if (a === 'reset') return send({ t: 'reset' });
});

$('#menuBtn').onclick = () => $('#rules').showModal();
$('#rulesClose').onclick = () => $('#rules').close();
$('#endGame').onclick = () => { $('#rules').close(); ask('Lõpetad istungi?', 'Praegune istung lõpeb kõigi jaoks ja kõik naasevad kohtusaali. Seisu ei saa taastada.', 'Lõpeta istung', () => send({ t: 'reset', force: true })); };

connect();
}
