// Simuleerib terve istungi robotmängijatega ja kontrollib, et mäng ei jää kinni ega leki hääli.
// Kasutus: node sim.mjs [ws-aadress] [mängijate arv] [hullus] [pikkus minutites]
const URL = process.argv[2] || 'ws://127.0.0.1:8787/ws';
const N = +(process.argv[3] || 5), HEAT = +(process.argv[4] || 10), LEN = +(process.argv[5] || 60);
const NAMES = ['Mari', 'Jaan', 'Kati', 'Peeter', 'Liis', 'Toomas', 'Kadri', 'Andres', 'Piret', 'Marko', 'Kertu', 'Rasmus', 'Eva', 'Siim', 'Anu'].slice(0, N);
const bots = [];
const seenPhases = {}, results = {}, errors = [], kinds = {};
let lastState = null, lastKey = '', stuckSince = Date.now(), done = false, leaks = 0, selfVotes = 0;
const pick = a => a[Math.floor(Math.random() * a.length)];

function bot(name, i) {
  const ws = new WebSocket(URL);
  const b = { name, ws, id: null, acted: '' };
  ws.onopen = () => ws.send(JSON.stringify({ t: 'join', name }));
  ws.onmessage = e => {
    const raw = String(e.data);
    const m = JSON.parse(raw);
    if (m.t === 'you') b.id = m.id;
    if (m.t === 'err') errors.push(name + ': ' + m.msg);
    if (m.t !== 'state') return;
    { const pubRaw = JSON.stringify(m.s); if (/"votes"|"ballots"|"cv"/.test(pubRaw)) { leaks++; if (leaks === 1) console.log('LEKE', pubRaw.match(/.{60}("votes"|"ballots"|"cv").{60}/)?.[0]); } }
    const s = m.s, me = m.me; if (!me) return;
    lastState = { phase: s.phase, pos: s.pos, mod: s.mod, judge: s.judge, sub: s.sub, voted: s.voted, waiting: s.waiting, accused: s.accused, card: s.card && (s.card.kind || s.card.cat), v: s.verdict && s.verdict.result };
    seenPhases[s.phase] = (seenPhases[s.phase] || 0) + 1;
    const key = s.phase + ':' + s.pos + ':' + JSON.stringify(s.sub || {});
    if (i === 0 && key !== lastKey) { lastKey = key; stuckSince = Date.now(); if (s.phase === 'vote' && s.card) kinds[s.card.kind || s.card.cat] = (kinds[s.card.kind || s.card.cat] || 0) + 1; }
    if (b.acted === key) return; // üks tegevus faasi kohta
    const send = o => setTimeout(() => ws.readyState === 1 && ws.send(JSON.stringify(o)), 20 + Math.random() * 80);
    const ids = s.players.map(p => p.id);
    const others = ids.filter(x => x !== b.id);
    const act = o => { b.acted = key; send(o); };
    switch (s.phase) {
      case 'lobby': if (i === 0 && s.players.length === N) act({ t: 'start' }); break;
      case 'const':
        b.acted = key;
        send({ t: 'cset', heat: HEAT + (i % 3) - 1, len: LEN, pkg: pick(['drama', 'rahvus', 'keha', 'seltskond', 'sega']) });
        setTimeout(() => ws.readyState === 1 && ws.send(JSON.stringify({ t: 'cset', ready: true })), 200);
        break;
      case 'write': if (s.judge === b.id) act({ t: 'write', q: 'Kes on roboti kohta kõige inimlikum?' }); break;
      case 'vote':
        if (s.waiting.includes(b.id)) {
          const t = Math.random() < 0.1 ? b.id : pick(others.length ? others : ids); // mõnikord proovib enda poolt
          if (t === b.id && N > 1) selfVotes++;
          act({ t: 'vote', target: t });
          if (t === b.id && N > 1) setTimeout(() => ws.readyState === 1 && ws.send(JSON.stringify({ t: 'vote', target: pick(others) })), 150);
        }
        break;
      case 'confess': if (s.waiting.includes(b.id)) act({ t: 'confess', v: Math.random() < .5 }); break;
      case 'faceoff':
        if (s.sub.stage === 'talk' && s.sub.cands[0] === b.id) act({ t: 'done' });
        else if (s.sub.stage === 'vote' && s.waiting.includes(b.id)) { const c = s.sub.cands.filter(x => x !== b.id); act({ t: 'fvote', target: pick(c.length ? c : s.sub.cands) }); }
        break;
      case 'partner': if (s.accused === b.id) act({ t: 'pick', target: pick(others) }); break;
      case 'testimony':
        if (s.accused === b.id) {
          const me2 = s.players.find(p => p.id === b.id);
          if (s.sub.part === 1 && me2.silence && Math.random() < 0.08) act({ t: 'silence' }); else act({ t: 'done' });
        }
        break;
      case 'jury': if (s.waiting.includes(b.id)) act({ t: 'jury', v: Math.random() < .5 }); break;
      case 'cross': if (N === 1) { if (i === 0) act({ t: 'next', pos: s.pos }); } else if (!s.sub.target && s.sub.asker === b.id) act({ t: 'pick', target: pick(others) }); else if (s.sub.target || N === 1) { if (i === 0) act({ t: 'next', pos: s.pos }); } break;
      case 'verdict': if (i === 0) { results[s.verdict.result] = (results[s.verdict.result] || 0) + 1; act({ t: 'next', pos: s.pos }); } break;
      case 'honor': if (i === 0) { results.honor = (results.honor || 0) + 1; act({ t: 'next', pos: s.pos }); } break;
      case 'end':
        if (!done) { done = true; console.log('LÕPP', N, 'mängijat, kaarte', s.total, '| põhiseadus', JSON.stringify(s.charter)); console.log('Tabel:', s.players.map(p => p.name + '=' + p.conv + '/' + p.acq + '/' + p.honor).join(' ')); finish(); }
        break;
    }
  };
  return b;
}

function finish() {
  console.log('Faasid:', JSON.stringify(seenPhases));
  console.log('Tulemused:', JSON.stringify(results), '| hääletuskaardid:', JSON.stringify(kinds));
  console.log('Lekkeid:', leaks, '| enda poolt hääletamise katseid:', selfVotes, '| vead:', JSON.stringify(errors.slice(0, 8)));
  bots.forEach(b => b.ws.close());
  setTimeout(() => process.exit(0), 300);
}

// alusta puhtalt: lõpeta võimalik vana istung
const reset = new WebSocket(URL);
reset.onopen = () => reset.send(JSON.stringify({ t: 'join', name: 'Mari' }));
reset.onmessage = e => { const m = JSON.parse(e.data); if (m.t === 'state' && m.s.phase === 'lobby' && m.me) m.s.players.filter(p => !p.online).forEach(p => reset.send(JSON.stringify({ t: 'kick', target: p.id }))); if (m.t === 'you') { reset.send(JSON.stringify({ t: 'reset', force: true })); setTimeout(() => reset.send(JSON.stringify({ t: 'leave' })), 100); setTimeout(() => { reset.close(); NAMES.forEach((n, i) => bots.push(bot(n, i))); }, 400); } };
setInterval(() => { if (!done && Date.now() - stuckSince > 25000) { console.log('KINNI', JSON.stringify(lastState)); finish(); } }, 1000);
