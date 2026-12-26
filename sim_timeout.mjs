// Simuleerib terve istungi 4 robotmängijaga ja kontrollib, et mäng ei jää kinni ega leki hääli.
const URL = process.argv[2] || 'ws://127.0.0.1:8787/ws';
const NAMES = ['Mari', 'Jaan', 'Kati', 'Peeter'];
const bots = [];
const seenPhases = {}, outcomes = {}, errors = [];
let lastState = null; let lastPos = -2, stuckSince = Date.now(), done = false, leaks = 0, reveals = 0;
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
    if (/"votes"|lastVotes/.test(raw)) leaks++;
    const s = m.s, me = m.me; if (!me) return; lastState = { phase: s.phase, pos: s.pos, mod: s.mod, judge: s.judge, sub: s.sub, voted: s.voted, online: s.online, deadline: s.deadline - m.now, card: s.card && s.card.kind, v: s.verdict && { g: s.verdict.guilty, o: s.verdict.outcome } };
    seenPhases[s.phase] = (seenPhases[s.phase] || 0) + 1;
    if (s.pos !== lastPos) { lastPos = s.pos; stuckSince = Date.now(); }
    const key = s.phase + ':' + s.pos + ':' + JSON.stringify(s.sub || {}) + (s.verdict?.outcome || '');
    if (b.acted === key) return; // üks tegevus faasi kohta
    const send = o => setTimeout(() => ws.readyState === 1 && ws.send(JSON.stringify(o)), 20 + Math.random() * 60);
    const ids = s.players.map(p => p.id);
    const others = ids.filter(x => x !== b.id);
    const act = o => { b.acted = key; send(o); };
    switch (s.phase) {
      case 'lobby': if (i === 0 && s.players.length === 4) act({ t: 'start' }); break;
      case 'const': act({ t: 'pkg', key: pick(['drama', 'rahvus', 'keha', 'digi', 'sega']) }); break;
      case 'vote': if (name === 'Peeter') break; if (s.mod !== 'judge' || s.judge === b.id) act({ t: 'vote', target: pick(ids) }); break;
      case 'confess': act({ t: 'confess', v: Math.random() < .5 }); break;
      case 'tie': if (s.judge === b.id) act({ t: 'pick', target: pick(s.sub.cands) }); break;
      case 'partner': if (s.verdict.guilty === b.id) act({ t: 'pick', target: pick(others) }); break;
      case 'cross': if (!s.sub.target && s.sub.asker === b.id) act({ t: 'pick', target: pick(others) }); else if (s.sub.target) act({ t: 'next', pos: s.pos }); break;
      case 'verdict': if (s.verdict.guilty === b.id) {
          if (me.revLeft > 0 && s.pos >= s.revealFrom) { const g = me.guiltyCards.find(x => !x.revealed); if (g) { reveals++; send({ t: 'reveal', h: g.h }); } }
          act({ t: 'act', a: pick((s.verdict.supreme ? ['interrogate', 'double', 'proof', 'defense'] : ['accept', 'accept', 'proof', 'defense']).concat(me.amnesty ? ['amnesty'] : [])) });
        } break;
      case 'speech': if (s.verdict.guilty === b.id) act({ t: 'speechDone' }); break;
      case 'appeal': if (s.verdict.guilty !== b.id) act({ t: 'appeal', v: Math.random() < .5 }); break;
      case 'penalty': if (s.pos >= 1) { console.log('Ajapiirang töötas: kaart', s.pos + 1, 'jõudis otsuseni ilma Peetri häälteta'); done = true; finish(); return; } outcomes[s.verdict.outcome || 'vaba'] = (outcomes[s.verdict.outcome || 'vaba'] || 0) + (i === 0 ? 1 : 0); act({ t: 'next', pos: s.pos }); break;
      case 'special': act({ t: 'next', pos: s.pos }); break;
      case 'end':
        if (!done) { done = true; console.log('LÕPP. Edetabel:', s.players.map(p => p.name + '=' + p.conv).join(' '), '| paljastusi:', s.reveals.length); finish(); }
        break;
    }
  };
  return b;
}

function finish() {
  console.log('Faasid:', JSON.stringify(seenPhases));
  console.log('Tulemused:', JSON.stringify(outcomes));
  console.log('Häälte lekkeid olekus:', leaks, '| vead:', errors.slice(0, 8));
  bots.forEach(b => b.ws.close());
  setTimeout(() => process.exit(0), 300);
}

// alusta puhtalt: lõpeta võimalik vana istung
const reset = new WebSocket(URL);
reset.onopen = () => reset.send(JSON.stringify({ t: 'join', name: 'Mari' }));
reset.onmessage = e => { const m = JSON.parse(e.data); if (m.t === 'you') { reset.send(JSON.stringify({ t: 'reset', force: true })); setTimeout(() => reset.send(JSON.stringify({ t: 'leave' })), 100); setTimeout(() => { reset.close(); NAMES.forEach((n, i) => bots.push(bot(n, i))); }, 400); } };
setInterval(() => { if (!done && Date.now() - stuckSince > 60000) { console.log('KINNI', JSON.stringify(lastState)); finish(); } }, 1000);
