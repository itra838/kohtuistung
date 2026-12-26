import { DurableObject } from 'cloudflare:workers';
import { CARDS, CAT_NAMES, PACKAGES, INTERROGATION, LENGTHS, deckSize, buildDeck } from './data.js';

const VOTE_MS = 45000;
const SPEECH_MS = 30000;
const MIN_PLAYERS = 1; // üksi saab mängu testida
const MAX_REVEALS = 2;
const REVEAL_FROM = 10; // paljastusi saab kasutada alates 11. kaardist
const BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Oodati WebSocketit', { status: 426 });
      return env.COURT.get(env.COURT.idFromName('kohtusaal')).fetch(req);
    }
    if (url.pathname === '/cards.json') {
      const order = ['m', 'u', 's', 'y', 'e'];
      const cards = CARDS.slice().sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat) || a.heat - b.heat || a.id - b.id)
        .map(c => ({ cat: c.cat, heat: c.heat, q: c.q, title: c.title || null, kind: c.kind || null }));
      return new Response(JSON.stringify({ cats: CAT_NAMES, cards }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300' } });
    }
    return env.ASSETS.fetch(req);
  },
};

const fresh = (players = []) => ({
  phase: 'lobby', players, votes: {}, deck: [], pos: -1, pkg: null, used: [], mod: null,
  judge: null, deadline: 0, sub: {}, history: [], reveals: [], verdict: null, seq: 0,
});

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickRandom = a => a[Math.floor(Math.random() * a.length)];
const group = c => (c.kind ? 'e' : c.heat >= 7 ? 'y' : c.cat);

export class Court extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => { this.s = (await ctx.storage.get('s')) || fresh(); });
  }

  async fetch() {
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1]);
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  // ---------- ühendused ----------
  sockets() { return this.ctx.getWebSockets().filter(w => w.readyState === 1); }
  onlineIds() { return new Set(this.sockets().map(w => (w.deserializeAttachment() || {}).id).filter(Boolean)); }
  player(id) { return this.s.players.find(p => p.id === id); }
  active() { const on = this.onlineIds(); return this.s.players.filter(p => on.has(p.id)); }
  name(id) { return this.player(id)?.name || '–'; }

  async webSocketMessage(ws, raw) {
    let m; try { m = JSON.parse(raw); } catch { return; }
    const att = ws.deserializeAttachment() || {};
    try {
      if (m.t === 'join') this.join(ws, m);
      else if (m.t === 'peek') { /* ainult olek */ }
      else if (att.id && this.player(att.id)) this.handle(att.id, m, ws);
    } catch (e) { this.err(ws, 'Midagi läks valesti: ' + e.message); }
    this.progress();
    await this.commit();
  }
  async webSocketClose(ws) { try { ws.close(); } catch {} this.progress(); await this.commit(); }
  async webSocketError() { this.progress(); await this.commit(); }
  async alarm() { this.timeout(); await this.commit(); }

  async commit() {
    await this.ctx.storage.put('s', this.s);
    if (this.s.deadline) await this.ctx.storage.setAlarm(this.s.deadline + 200); else await this.ctx.storage.deleteAlarm();
    this.broadcast();
  }

  err(ws, msg) { try { ws.send(JSON.stringify({ t: 'err', msg })); } catch {} }

  join(ws, m) {
    const s = this.s;
    const name = String(m.name || '').trim().replace(/\s+/g, ' ').slice(0, 20);
    let p = m.id && this.player(m.id);
    if (!p && name) {
      const same = s.players.find(x => x.name.toLowerCase() === name.toLowerCase());
      if (same) {
        if (this.onlineIds().has(same.id)) return this.err(ws, 'See nimi on juba kohtusaalis. Vali teine nimi.');
        p = same; // telefon vahetus või sulgus: võtab oma koha tagasi
      } else if (s.phase === 'lobby' || s.phase === 'end') {
        if (s.phase === 'end') { this.s = fresh(s.players.map(x => ({ ...x, amnesty: 1, earned: 0, usedRev: 0, conv: 0 }))); return this.join(ws, m); }
        p = { id: crypto.randomUUID(), name, amnesty: 1, earned: 0, usedRev: 0, conv: 0 };
        s.players.push(p);
      } else {
        return this.err(ws, 'Istung on juba alanud. Uued mängijad saavad liituda järgmise istungiga.');
      }
    }
    if (!p) { try { ws.send(JSON.stringify({ t: 'forget' })); } catch {} return; }
    ws.serializeAttachment({ id: p.id });
    ws.send(JSON.stringify({ t: 'you', id: p.id, name: p.name }));
  }

  // ---------- tegevused ----------
  handle(pid, m, ws) {
    const s = this.s, me = this.player(pid);
    const ph = s.phase;
    switch (m.t) {
      case 'leave':
        if (ph === 'lobby') { s.players = s.players.filter(p => p.id !== pid); ws.serializeAttachment({}); ws.send(JSON.stringify({ t: 'forget' })); }
        return;
      case 'start':
        if (ph !== 'lobby') return;
        if (s.players.length < MIN_PLAYERS) return this.err(ws, 'Istungi alustamiseks on vaja vähemalt üht mängijat.');
        s.phase = 'const'; s.votes = {}; s.lenVotes = {}; s.deadline = Date.now() + VOTE_MS;
        return;
      case 'pkg':
        if (ph === 'const' && PACKAGES.some(p => p.key === m.key)) s.votes[pid] = m.key;
        return;
      case 'len':
        if (ph === 'const' && LENGTHS.some(l => l.key === m.key)) { s.lenVotes = s.lenVotes || {}; s.lenVotes[pid] = m.key; }
        return;
      case 'vote':
        if (ph !== 'vote' || !this.player(m.target)) return;
        if (s.mod === 'judge' && pid !== s.judge) return;
        s.votes[pid] = m.target;
        return;
      case 'confess':
        if (ph === 'confess') s.sub.answers[pid] = !!m.v;
        return;
      case 'pick': {
        const t = m.target;
        if (ph === 'tie' && pid === s.judge && s.sub.cands.includes(t)) return this.convict(t);
        if (ph === 'partner' && pid === s.verdict.guilty && t !== pid && this.player(t)) { s.verdict.partner = t; return this.toVerdict(); }
        if (ph === 'cross' && pid === s.sub.asker && !s.sub.target && t !== pid && this.player(t)) { s.sub.target = t; return; }
        return;
      }
      case 'act': return this.act(pid, m.a);
      case 'force': // süüdlane on kadunud: teised kannavad karistuse üle
        if (ph === 'verdict' && !this.onlineIds().has(s.verdict.guilty)) { s.verdict.pens = [s.verdict.supreme ? INTERROGATION : s.verdict.first]; s.verdict.outcome = 'karistus'; this.toPenalty(); }
        return;
      case 'kick':
        if (ph === 'lobby' && m.target !== pid && !this.onlineIds().has(m.target)) s.players = s.players.filter(p => p.id !== m.target);
        return;
      case 'appeal':
        if (ph === 'appeal' && pid !== s.verdict.guilty) s.sub.votes[pid] = !!m.v;
        return;
      case 'speechDone':
        if (ph === 'speech' && pid === s.verdict.guilty) this.toAppeal('defense');
        return;
      case 'next':
        if (['special', 'cross', 'penalty'].includes(ph) && m.pos === s.pos) { // pos kaitseb topeltvajutuse eest
          if (ph === 'cross' && !s.sub.target && s.players.length > 1) return;
          this.nextCard();
        }
        return;
      case 'reveal': return this.reveal(pid, m.h, ws);
      case 'reset':
        if (ph === 'end' || m.force) {
          this.s = fresh(s.players.map(p => ({ ...p, amnesty: 1, earned: 0, usedRev: 0, conv: 0 })));
        }
        return;
    }
  }

  // ---------- kulg ----------
  progress() {
    const s = this.s;
    const act = this.active();
    const n = act.length;
    const has = obj => act.filter(p => p.id in obj).length;
    if (s.phase === 'const' && n && has(s.votes) >= n && has(s.lenVotes || {}) >= n) this.resolveConst();
    else if (s.phase === 'vote') {
      if (s.mod === 'judge') { if (s.votes[s.judge]) this.resolveVote(); }
      else if (n && has(s.votes) >= n) this.resolveVote();
    } else if (s.phase === 'confess' && n && has(s.sub.answers) >= n) this.resolveConfess();
    else if (s.phase === 'appeal') {
      const voters = act.filter(p => p.id !== s.verdict.guilty);
      if (!voters.length || voters.every(p => p.id in s.sub.votes)) this.resolveAppeal();
    }
  }

  timeout() {
    const s = this.s;
    if (!s.deadline || Date.now() < s.deadline) return;
    s.deadline = 0;
    switch (s.phase) {
      case 'const': return this.resolveConst();
      case 'vote': return this.resolveVote(true);
      case 'confess': return this.resolveConfess();
      case 'tie': return this.convict(pickRandom(s.sub.cands));
      case 'partner': {
        const others = s.players.filter(p => p.id !== s.verdict.guilty);
        s.verdict.partner = pickRandom(others).id; return this.toVerdict();
      }
      case 'speech': return this.toAppeal('defense');
      case 'appeal': return this.resolveAppeal();
      case 'verdict': return; // süüdlane peab ise valima
    }
  }

  resolveConst() {
    const s = this.s;
    const count = {};
    Object.values(s.votes).forEach(k => { count[k] = (count[k] || 0) + 1; });
    const max = Math.max(0, ...Object.values(count));
    const best = max ? Object.keys(count).filter(k => count[k] === max) : PACKAGES.map(p => p.key);
    s.pkg = pickRandom(best);
    s.constTally = count;
    const lc = {};
    Object.values(s.lenVotes || {}).forEach(k => { lc[k] = (lc[k] || 0) + 1; });
    const lmax = Math.max(0, ...Object.values(lc));
    s.len = lmax ? pickRandom(Object.keys(lc).filter(k => lc[k] === lmax)) : 'full';
    s.deck = buildDeck(Math.random, s.len);
    s.pos = -1;
    this.nextCard();
  }

  card() { return BY_ID[this.s.deck[this.s.pos]]; }

  computeJudge(c) {
    const s = this.s;
    const g = group(c);
    let pool = this.active();
    if (!pool.length) pool = s.players.slice();
    const recv = id => s.history.filter(h => g === 'e' || h.group === g).reduce((a, h) => a + (h.tally[id] || 0), 0);
    const seed = (s.pos * 7919) % 1000;
    pool.sort((a, b) => recv(a.id) - recv(b.id) || a.conv - b.conv || ((a.id.charCodeAt(0) + seed) % 13) - ((b.id.charCodeAt(0) + seed) % 13));
    return pool[0].id;
  }

  nextCard() {
    const s = this.s;
    s.pos++;
    s.votes = {}; s.sub = {}; s.verdict = null; s.deadline = 0;
    if (s.pos >= s.deck.length) { s.phase = 'end'; return; }
    const c = this.card();
    s.judge = this.computeJudge(c);
    if (c.kind === 'judge' || c.kind === 'accomplice' || c.kind === 'reverse') {
      s.mod = c.kind; s.phase = 'special'; return;
    }
    if (c.kind === 'cross') {
      const last = [...s.history].reverse().find(h => h.guilty);
      s.phase = 'cross'; s.sub = { asker: last ? last.guilty : s.judge, target: null }; return;
    }
    if (c.kind === 'confession') {
      s.phase = 'confess'; s.sub = { answers: {} }; s.deadline = Date.now() + VOTE_MS; return;
    }
    s.phase = 'vote'; s.deadline = Date.now() + VOTE_MS;
  }

  resolveConfess() {
    const s = this.s;
    s.sub = { yes: Object.values(s.sub.answers).filter(Boolean).length, total: Object.keys(s.sub.answers).length };
    s.votes = {};
    s.phase = 'vote'; s.deadline = Date.now() + VOTE_MS;
  }

  resolveVote(timedOut = false) {
    const s = this.s;
    const tally = {};
    s.players.forEach(p => { tally[p.id] = 0; });
    const valid = Object.entries(s.votes).filter(([v, t]) => this.player(v) && t in tally);
    valid.forEach(([, t]) => { tally[t]++; });
    s.deadline = 0;
    s.lastTally = tally;
    s.lastVotes = Object.fromEntries(valid);
    const mod = s.mod;
    if (mod === 'judge') {
      s.mod = null;
      const pick = s.votes[s.judge];
      return this.convict(pick && this.player(pick) ? pick : pickRandom(s.players).id);
    }
    if (!valid.length) { // keegi ei hääletanud
      s.history.push({ pos: s.pos, id: this.card().id, group: group(this.card()), tally, votes: {}, guilty: null, skipped: true });
      return this.nextCard();
    }
    if (mod === 'reverse') s.mod = null;
    const vals = s.players.map(p => tally[p.id]);
    const target = mod === 'reverse' ? Math.min(...vals) : Math.max(...vals);
    const cands = s.players.filter(p => tally[p.id] === target).map(p => p.id);
    if (cands.length === 1) return this.convict(cands[0]);
    s.phase = 'tie'; s.sub = { ...s.sub, cands, reverse: mod === 'reverse' }; s.deadline = Date.now() + VOTE_MS;
  }

  convict(g) {
    const s = this.s, c = this.card(), p = this.player(g);
    const supreme = c.heat >= 7;
    p.conv++;
    let earned = false;
    if ((supreme || p.conv === 3) && p.earned < MAX_REVEALS) { p.earned++; earned = true; }
    const accomplice = s.mod === 'accomplice';
    if (accomplice) s.mod = null;
    s.history.push({ pos: s.pos, id: c.id, group: group(c), tally: s.lastTally || {}, votes: s.lastVotes || {}, guilty: g, supreme, revealed: false });
    s.verdict = { guilty: g, supreme, earned, tally: s.lastTally || {}, partner: null, pens: [], outcome: null, first: this.drawPenalty() };
    s.deadline = 0;
    if (accomplice && s.players.length > 1) { s.phase = 'partner'; s.deadline = Date.now() + VOTE_MS; return; }
    this.toVerdict();
  }

  toVerdict() { this.s.phase = 'verdict'; this.s.deadline = 0; }

  drawPenalty(hard = false) {
    const s = this.s;
    const pk = PACKAGES.find(p => p.key === s.pkg) || PACKAGES[0];
    const field = hard ? 'hard' : 'list';
    let list = pk.key === 'sega' ? PACKAGES.flatMap(p => p[field]) : pk[field];
    let avail = list.filter(x => !s.used.includes(x));
    if (!avail.length) { s.used = s.used.filter(x => !list.includes(x)); avail = list.slice(); }
    const x = pickRandom(avail);
    s.used.push(x);
    return x;
  }

  act(pid, a) {
    const s = this.s, v = s.verdict;
    if (s.phase !== 'verdict' || !v || pid !== v.guilty) return;
    const p = this.player(pid);
    if (a === 'accept') { v.pens = [v.first]; v.outcome = 'karistus'; return this.toPenalty(); }
    if (a === 'interrogate' && v.supreme) { v.pens = [INTERROGATION]; v.outcome = 'ülekuulamine'; return this.toPenalty(); }
    if (a === 'hard' && v.supreme) { v.pens = [this.drawPenalty(true)]; v.outcome = 'raske'; return this.toPenalty(); }
    if (a === 'amnesty' && p.amnesty <= 0) return; // nupp on telefonis välja lülitatud
    if (a === 'amnesty' && p.amnesty > 0) { p.amnesty--; v.outcome = 'amnestia'; v.pens = []; return this.toPenalty(); }
    if (a === 'proof') return this.toAppeal('proof');
    if (a === 'defense') { s.phase = 'speech'; s.deadline = Date.now() + SPEECH_MS; }
  }

  toAppeal(kind) {
    const s = this.s;
    s.phase = 'appeal'; s.sub = { kind, votes: {} }; s.deadline = Date.now() + VOTE_MS;
  }

  resolveAppeal() {
    const s = this.s, v = s.verdict;
    const vals = Object.values(s.sub.votes);
    const yes = vals.filter(Boolean).length, no = vals.length - yes;
    const won = vals.length === 0 ? true : yes > no; // üksi mängides pole kedagi vastu hääletamas
    s.sub.result = { yes, no, won };
    v.appeal = { kind: s.sub.kind, yes, no, won };
    if (won) {
      v.pens = [];
      if (s.sub.kind === 'defense') { v.outcome = 'õigeks'; this.player(v.guilty).conv--; }
      else v.outcome = 'tõend';
    } else if (s.sub.kind === 'defense') {
      v.outcome = 'kaitsekõne kukkus läbi';
      v.pens = [this.drawPenalty(true)];
    } else {
      v.outcome = 'tõend ei läinud arvesse';
      v.pens = [v.supreme ? INTERROGATION : v.first];
    }
    this.toPenalty();
  }

  toPenalty() {
    const s = this.s, v = s.verdict;
    const h = s.history[s.history.length - 1];
    if (h) { h.outcome = v.outcome; h.pens = v.pens; h.partner = v.partner; }
    s.phase = 'penalty'; s.deadline = 0;
  }

  reveal(pid, h, ws) {
    const s = this.s, p = this.player(pid);
    const entry = s.history[h];
    if (!entry || entry.guilty !== pid) return this.err(ws, 'Paljastada saad ainult kaarti, millel sind süüdi mõisteti.');
    if (s.pos < REVEAL_FROM) return this.err(ws, `Paljastusi saab kasutada alates ${REVEAL_FROM + 1}. kaardist.`);
    if (p.earned - p.usedRev <= 0) return this.err(ws, 'Sul ei ole praegu ühtegi paljastust.');
    if (entry.revealed) return this.err(ws, 'See kaart on juba paljastatud.');
    p.usedRev++;
    entry.revealed = true;
    const voters = Object.entries(entry.votes).filter(([, t]) => t === pid).map(([v]) => this.name(v));
    s.reveals.push({ n: s.reveals.length + 1, by: p.name, q: BY_ID[entry.id].q, voters });
  }

  // ---------- olek telefonidele ----------
  view(pid) {
    const s = this.s;
    const on = this.onlineIds();
    const c = s.pos >= 0 && s.pos < s.deck.length ? this.card() : null;
    const players = s.players.map(p => ({ id: p.id, name: p.name, conv: p.conv, amnesty: p.amnesty, online: on.has(p.id) }));
    const voted = Object.keys(s.phase === 'confess' ? s.sub.answers || {} : s.phase === 'appeal' ? s.sub.votes || {} : s.votes).filter(id => on.has(id));
    const pub = {
      phase: s.phase, players, pos: s.pos, total: s.deck.length || CARDS.length, deadline: s.deadline,
      pkg: s.pkg, judge: s.judge, mod: s.mod, voted, online: players.filter(p => p.online).length,
      card: c && { id: c.id, q: c.q, ask: c.ask, title: c.title, kind: c.kind, heat: c.heat, cat: group(c), catName: CAT_NAMES[group(c)] },
      constCount: s.phase === 'const' ? Object.keys(s.votes).filter(id => (s.lenVotes || {})[id]).length : 0, len: s.len || null,
      constTally: s.constTally || null,
      reveals: s.reveals, revealFrom: REVEAL_FROM,
    };
    const sub = s.sub || {};
    if (s.phase === 'tie') pub.sub = { cands: sub.cands, reverse: sub.reverse };
    if (s.phase === 'cross') pub.sub = { asker: sub.asker, target: sub.target };
    if (s.phase === 'vote' && 'yes' in sub) pub.sub = { yes: sub.yes, total: sub.total };
    if (s.phase === 'appeal') pub.sub = { kind: sub.kind };
    if (s.verdict) {
      const v = s.verdict;
      pub.verdict = { guilty: v.guilty, supreme: v.supreme, earned: v.earned, partner: v.partner, pens: v.pens, outcome: v.outcome, appeal: v.appeal || null, first: s.phase === 'verdict' || v.guilty === pid ? v.first : null,
        tally: Object.entries(v.tally).map(([id, n]) => ({ id, n })).filter(x => x.n > 0).sort((a, b) => b.n - a.n) };
    }
    const p = this.player(pid);
    const me = p && {
      id: p.id, amnesty: p.amnesty, revLeft: p.earned - p.usedRev, conv: p.conv,
      len: s.phase === 'const' ? (s.lenVotes || {})[pid] || null : null,
      vote: s.phase === 'const' ? s.votes[pid] : s.phase === 'vote' ? s.votes[pid] : s.phase === 'confess' ? (pid in (sub.answers || {}) ? sub.answers[pid] : null) : s.phase === 'appeal' ? (pid in (sub.votes || {}) ? sub.votes[pid] : null) : null,
      guiltyCards: s.history.map((h, i) => ({ h: i, guilty: h.guilty, q: BY_ID[h.id].q, revealed: h.revealed })).filter(x => x.guilty === pid).map(({ h, q, revealed }) => ({ h, q, revealed })),
    };
    return { t: 'state', now: Date.now(), s: pub, me };
  }

  broadcast() {
    const info = JSON.stringify({ t: 'info', lengths: LENGTHS.map(l => ({ key: l.key, name: l.name, cards: deckSize(l.key), minutes: Math.round(deckSize(l.key) * l.minutes / 5) * 5 })), packages: PACKAGES.map(p => ({ key: p.key, name: p.name, theme: p.theme, sample: p.key === 'sega' ? PACKAGES.filter(x => x.list.length).map(x => x.list[0]) : p.list.slice(0, 3), count: p.key === 'sega' ? PACKAGES.reduce((a, x) => a + x.list.length, 0) : p.list.length, hardSample: p.key === 'sega' ? PACKAGES[0].hard[0] : p.hard[0], hardCount: p.key === 'sega' ? PACKAGES.reduce((a, x) => a + x.hard.length, 0) : p.hard.length })) });
    for (const ws of this.sockets()) {
      const id = (ws.deserializeAttachment() || {}).id;
      try { ws.send(info); ws.send(JSON.stringify(this.view(id))); } catch {}
    }
  }
}
