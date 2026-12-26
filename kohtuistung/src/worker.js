import { DurableObject } from 'cloudflare:workers';
import { CARDS, CAT_NAMES, PACKAGES, HEAT_LEVELS, planGame, buildDeck } from './data.js';

const VOTE_MS = 45000;
const CONST_MS = 90000;
const PART_MS = 20000;   // ütluse kumbki osa
const JURY_MS = 30000;
const FACE_MS = 15000;   // vastasseisus igaühele
const PICK_MS = 25000;
const WRITE_MS = 60000;
const MAX_PLAYERS = 15;
const DEF_HEAT = 6, DEF_LEN = 90;
const BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
const MOD_KINDS = ['judge', 'accomplice'];
const FALLBACK_Q = 'Kes on täna õhtul kõige rohkem naernud?';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/ws') {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Oodati WebSocketit', { status: 426 });
      return env.COURT.get(env.COURT.idFromName('kohtusaal')).fetch(req);
    }
    if (url.pathname === '/cards.json') {
      const order = ['m', 'u', 's', 'y', 'a', 'e'];
      const cards = CARDS.slice().sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat) || a.heat - b.heat || a.id - b.id)
        .map(c => ({ id: c.id, cat: c.cat, heat: c.heat, q: c.kind === 'confession' ? '„' + c.st + '“ ' + c.q : c.q, title: c.title || null, kind: c.kind || null, st: c.st || null, pq: c.pq || null }));
      const packages = PACKAGES.filter(p => p.list.length).map(p => ({ key: p.key, name: p.name, theme: p.theme, list: p.list, hard: p.hard }));
      return new Response(JSON.stringify({ cats: CAT_NAMES, cards, packages }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
    }
    if (url.pathname === '/pakk.json') { // kaardimängu segatud pakk: ?hullus=1–10&pikkus=30–150&n=3–15
      const num = (k, lo, hi, def) => { const v = parseInt(url.searchParams.get(k), 10); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : def; };
      const pakk = buildDeck(Math.random, num('hullus', 1, 10, DEF_HEAT), num('pikkus', 30, 150, DEF_LEN), num('n', 1, MAX_PLAYERS, 6));
      return new Response(JSON.stringify(pakk), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
    }
    return env.ASSETS.fetch(req);
  },
};

const newPlayer = (name, id = crypto.randomUUID()) => ({ id, name, conv: 0, acq: 0, honor: 0, silence: 1 });
const resetPlayer = p => ({ id: p.id, name: p.name, conv: 0, acq: 0, honor: 0, silence: 1 });
const fresh = (players = []) => ({
  phase: 'lobby', players, votes: {}, deck: [], pos: -1, pkg: null, used: [], judge: null, nextJudge: null,
  deadline: 0, sub: {}, history: [], verdict: null, cv: {}, charter: null, custom: null, accused: null, partner: null, seq: 0,
});

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickRandom = a => a[Math.floor(Math.random() * a.length)];
const group = c => (c.kind ? 'e' : c.cat === 'a' ? 'a' : c.heat >= 7 ? 'y' : c.cat);
const median = a => { const s = a.slice().sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

export class Court extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      const s = await ctx.storage.get('s');
      const known = s?.deck?.every(e => BY_ID[e.id] && (!e.q || BY_ID[e.q])); // pooleli mängus võib olla kaart, mis on vahepeal eemaldatud
      this.s = s && s.v === 2 && known ? s : { ...fresh((s?.players || []).map(resetPlayer)), v: 2 }; // vana versiooni seis algab puhtalt
    });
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
  solo() { return this.s.players.length === 1; }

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
  async alarm() { this.timeout(); this.progress(); await this.commit(); }

  async commit() {
    this.s.v = 2;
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
        if (s.players.length >= MAX_PLAYERS) return this.err(ws, 'Kohtusaal on täis: korraga saab mängida kuni ' + MAX_PLAYERS + ' mängijat.');
        if (s.phase === 'end') { this.s = { ...fresh(s.players.map(resetPlayer)), v: 2 }; return this.join(ws, m); }
        p = newPlayer(name);
        s.players.push(p);
      } else {
        return this.err(ws, 'Istung on juba alanud. Uued mängijad saavad liituda järgmise istungiga.');
      }
    }
    if (!p) { try { ws.send(JSON.stringify({ t: 'forget' })); } catch {} return; }
    ws.serializeAttachment({ id: p.id });
    ws.send(JSON.stringify({ t: 'you', id: p.id, name: p.name }));
  }

  // ---------- abi ----------
  entry() { return this.s.deck[this.s.pos]; }
  card() { const e = this.entry(); return e && BY_ID[e.id]; }
  qcard() { const e = this.entry(); if (!e) return null; return e.q ? BY_ID[e.q] : BY_ID[e.id]; } // küsimus, mille üle hääletatakse
  question() {
    const s = this.s, c = this.card();
    if (!c) return '';
    if (c.kind === 'custom') return s.custom || '';
    if (c.kind === 'confession') return c.ask;
    return this.qcard().q;
  }
  supreme() { const q = this.qcard(); return !!q && !q.kind && q.cat !== 'a' && q.heat >= 7; }
  mod() { const c = this.card(); return c && MOD_KINDS.includes(c.kind) ? c.kind : null; }
  isHonor() { const c = this.card(); return !!c && c.cat === 'a'; }
  // kes saavad selles faasis hääletada
  voters() {
    const s = this.s, act = this.active();
    switch (s.phase) {
      case 'const': case 'confess': return act;
      case 'vote': return this.mod() === 'judge' ? act.filter(p => p.id === s.judge) : act;
      case 'faceoff': return s.sub.stage === 'vote' ? act : [];
      case 'jury': {
        const j = act.filter(p => p.id !== s.accused && p.id !== s.partner);
        return j.length ? j : this.solo() ? act : [];
      }
      default: return [];
    }
  }
  ballots() {
    const s = this.s;
    if (s.phase === 'const') return Object.fromEntries(Object.entries(s.cv).filter(([, v]) => v.ready));
    if (s.phase === 'vote') return s.votes;
    if (s.phase === 'confess' || s.phase === 'jury' || s.phase === 'faceoff') return s.sub.ballots || {};
    return {};
  }

  // ---------- tegevused ----------
  handle(pid, m, ws) {
    const s = this.s;
    const ph = s.phase;
    switch (m.t) {
      case 'leave':
        if (ph === 'lobby') { s.players = s.players.filter(p => p.id !== pid); ws.serializeAttachment({}); ws.send(JSON.stringify({ t: 'forget' })); }
        return;
      case 'kick':
        if (ph === 'lobby' && m.target !== pid && !this.onlineIds().has(m.target)) s.players = s.players.filter(p => p.id !== m.target);
        return;
      case 'start':
        if (ph !== 'lobby' || !s.players.length) return;
        s.phase = 'const'; s.cv = {}; s.deadline = Date.now() + CONST_MS;
        return;
      case 'cset': {
        if (ph !== 'const') return;
        const cur = s.cv[pid] || { heat: DEF_HEAT, len: DEF_LEN, pkg: null, ready: false };
        if (Number.isFinite(+m.heat)) cur.heat = Math.max(1, Math.min(10, Math.round(+m.heat)));
        if (Number.isFinite(+m.len)) cur.len = Math.max(30, Math.min(150, Math.round(+m.len / 15) * 15));
        if (PACKAGES.some(p => p.key === m.pkg)) cur.pkg = m.pkg;
        if ('ready' in m) cur.ready = !!m.ready && !!cur.pkg;
        s.cv[pid] = cur;
        return;
      }
      case 'vote': {
        if (ph !== 'vote' || !this.player(m.target)) return;
        if (this.mod() === 'judge' && pid !== s.judge) return;
        if (m.target === pid && !this.solo()) return; // enda poolt ei saa hääletada
        s.votes[pid] = m.target;
        return;
      }
      case 'confess':
        if (ph === 'confess') s.sub.ballots[pid] = !!m.v;
        return;
      case 'fvote':
        if (ph === 'faceoff' && s.sub.stage === 'vote' && s.sub.cands.includes(m.target) && (m.target !== pid || s.sub.cands.length === 1 || this.solo())) s.sub.ballots[pid] = m.target;
        return;
      case 'jury':
        if (ph === 'jury' && this.voters().some(p => p.id === pid)) s.sub.ballots[pid] = !!m.v;
        return;
      case 'pick': {
        const t = m.target;
        if (ph === 'partner' && pid === s.accused && t !== pid && this.player(t)) { s.partner = t; return this.afterPartner(); }
        if (ph === 'cross' && pid === s.sub.asker && !s.sub.target && t !== pid && this.player(t)) { s.sub.target = t; return; }
        return;
      }
      case 'write': {
        if (ph !== 'write' || pid !== s.judge) return;
        const q = String(m.q || '').trim().replace(/\s+/g, ' ').slice(0, 140);
        if (q.length < 5) return this.err(ws, 'Kirjuta küsimus, mis on vähemalt paar sõna pikk.');
        s.custom = q; return this.toVote();
      }
      case 'done': // ütluse osa või vastasseisu kõne on läbi
        if (ph === 'testimony' && (pid === s.accused || pid === s.partner)) return this.nextPart();
        if (ph === 'faceoff' && s.sub.stage === 'talk' && s.sub.cands.includes(pid)) return this.faceVote();
        return;
      case 'silence': {
        const p = this.player(pid);
        if (!['testimony', 'partner'].includes(ph) || pid !== s.accused || !p.silence) return;
        p.silence--;
        return this.toVerdict('silent');
      }
      case 'next':
        if (!['verdict', 'honor', 'cross'].includes(ph) || m.pos !== s.pos) return; // pos kaitseb topeltvajutuse eest
        if (ph === 'cross' && !s.sub.target && !this.solo() && this.onlineIds().has(s.sub.asker)) return;
        return this.nextCard();
      case 'reset':
        if (ph === 'end' || m.force) this.s = { ...fresh(s.players.map(resetPlayer)), v: 2 };
        return;
    }
  }

  // ---------- kulg ----------
  progress() {
    const s = this.s;
    const v = this.voters();
    if (!v.length) {
      if (s.phase === 'jury' && s.deadline) return this.resolveJury(); // žüriid pole kohal
      return;
    }
    const b = this.ballots();
    if (!v.every(p => p.id in b)) return;
    switch (s.phase) {
      case 'const': return this.resolveConst();
      case 'vote': return this.resolveVote();
      case 'confess': return this.resolveConfess();
      case 'faceoff': return this.resolveFace();
      case 'jury': return this.resolveJury();
    }
  }

  timeout() {
    const s = this.s;
    if (!s.deadline || Date.now() < s.deadline) return;
    s.deadline = 0;
    switch (s.phase) {
      case 'const': return this.resolveConst();
      case 'write': s.custom = FALLBACK_Q; return this.toVote();
      case 'vote': return this.resolveVote();
      case 'confess': return this.resolveConfess();
      case 'faceoff': return s.sub.stage === 'talk' ? this.faceVote() : this.resolveFace();
      case 'partner': s.partner = pickRandom(s.players.filter(p => p.id !== s.accused)).id; return this.afterPartner();
      case 'testimony': return this.nextPart();
      case 'jury': return this.resolveJury();
    }
  }

  resolveConst() {
    const s = this.s;
    const ids = this.active().map(p => p.id);
    const vals = (ids.length ? ids : s.players.map(p => p.id)).map(id => s.cv[id] || { heat: DEF_HEAT, len: DEF_LEN });
    const heat = Math.round(median(vals.map(v => v.heat)));
    const len = Math.round(median(vals.map(v => v.len)) / 15) * 15;
    const count = {};
    Object.values(s.cv).forEach(v => { if (v.pkg) count[v.pkg] = (count[v.pkg] || 0) + 1; });
    const max = Math.max(0, ...Object.values(count));
    s.pkg = pickRandom(max ? Object.keys(count).filter(k => count[k] === max) : PACKAGES.map(p => p.key));
    const { deck, plan } = buildDeck(Math.random, heat, len, s.players.length);
    s.deck = deck;
    s.charter = { heat, len, cards: deck.length, minutes: plan.minutes, pkg: s.pkg, pkgTally: count };
    s.pos = -1;
    this.nextCard();
  }

  computeJudge(c) {
    const s = this.s;
    const g = group(c);
    let pool = this.active();
    if (!pool.length) pool = s.players.slice();
    if (s.nextJudge && pool.some(p => p.id === s.nextJudge)) return s.nextJudge; // õigeks mõistetu või austatu
    const recv = id => s.history.filter(h => g === 'e' || g === 'a' || h.group === g).reduce((a, h) => a + (h.tally[id] || 0), 0);
    const seed = (s.pos * 7919) % 1000;
    pool.sort((a, b) => recv(a.id) - recv(b.id) || a.conv - b.conv || ((a.id.charCodeAt(0) + seed) % 13) - ((b.id.charCodeAt(0) + seed) % 13));
    return pool[0].id;
  }

  nextCard() {
    const s = this.s;
    s.pos++;
    s.votes = {}; s.sub = {}; s.verdict = null; s.deadline = 0; s.accused = null; s.partner = null; s.custom = null; s.tally = null;
    if (s.pos >= s.deck.length) { s.phase = 'end'; s.deadline = 0; return; }
    const c = this.card();
    s.judge = this.computeJudge(c);
    s.nextJudge = null;
    if (c.kind === 'custom') { s.phase = 'write'; s.deadline = Date.now() + WRITE_MS; return; }
    if (c.kind === 'cross') {
      const last = [...s.history].reverse().find(h => h.guilty);
      const asker = last && this.onlineIds().has(last.guilty) ? last.guilty : s.judge;
      s.phase = 'cross'; s.sub = { asker, target: null }; return;
    }
    if (c.kind === 'confession') { s.phase = 'confess'; s.sub = { ballots: {} }; s.deadline = Date.now() + VOTE_MS; return; }
    this.toVote();
  }

  toVote() { const s = this.s; s.phase = 'vote'; s.votes = {}; s.deadline = Date.now() + VOTE_MS; }

  resolveConfess() {
    const s = this.s;
    const a = Object.values(s.sub.ballots || {});
    s.sub = { yes: a.filter(Boolean).length, total: a.length };
    this.toVote();
  }

  resolveVote() {
    const s = this.s;
    const tally = {};
    s.players.forEach(p => { tally[p.id] = 0; });
    const valid = Object.entries(s.votes).filter(([v, t]) => this.player(v) && t in tally);
    valid.forEach(([, t]) => { tally[t]++; });
    s.deadline = 0;
    s.tally = tally;
    const mod = this.mod();
    if (mod === 'judge') {
      const pick = s.votes[s.judge];
      return this.accuse(pick && this.player(pick) ? pick : pickRandom(s.players).id);
    }
    if (!valid.length) { // keegi ei hääletanud
      s.history.push({ pos: s.pos, id: this.qcard().id, group: group(this.qcard()), tally, guilty: null, result: 'skip' });
      return this.nextCard();
    }
    const vals = s.players.map(p => tally[p.id]);
    if (this.isHonor()) {
      const top = Math.max(...vals);
      const honored = s.players.filter(p => tally[p.id] === top).map(p => p.id);
      honored.forEach(id => { this.player(id).honor++; });
      s.nextJudge = pickRandom(honored);
      s.history.push({ pos: s.pos, id: this.card().id, group: 'a', tally, guilty: null, honored, result: 'honor' });
      s.verdict = { honored, tally: this.pubTally(tally) };
      s.phase = 'honor';
      return;
    }
    const target = Math.max(...vals);
    const cands = s.players.filter(p => tally[p.id] === target).map(p => p.id);
    if (cands.length === 1) return this.accuse(cands[0]);
    // viik: vastasseis
    s.phase = 'faceoff';
    s.sub = { cands: shuffle(cands), stage: 'talk', ballots: {} };
    s.deadline = Date.now() + Math.min(60000, FACE_MS * cands.length);
  }

  faceVote() { const s = this.s; s.sub.stage = 'vote'; s.sub.ballots = {}; s.deadline = Date.now() + JURY_MS; }

  resolveFace() {
    const s = this.s, cands = s.sub.cands;
    const c = {}; cands.forEach(id => { c[id] = 0; });
    Object.values(s.sub.ballots).forEach(t => { if (t in c) c[t]++; });
    const top = Math.max(...Object.values(c));
    const best = cands.filter(id => c[id] === top);
    const g = pickRandom(best);
    s.faceResult = { counts: cands.map(id => ({ id, n: c[id] })), lot: best.length > 1 };
    s.accused = g;
    s.sub = {};
    if (this.mod() === 'accomplice' && s.players.length > 1) { s.phase = 'partner'; s.sub = { after: 'verdict' }; s.deadline = Date.now() + PICK_MS; return; }
    this.toVerdict('guilty', 'faceoff');
  }

  accuse(id) {
    const s = this.s;
    s.accused = id; s.faceResult = null;
    if (this.mod() === 'accomplice' && s.players.length > 1) { s.phase = 'partner'; s.sub = { after: 'testimony' }; s.deadline = Date.now() + PICK_MS; return; }
    this.toTestimony();
  }

  afterPartner() {
    const s = this.s;
    if (s.sub.after === 'verdict') return this.toVerdict('guilty', 'faceoff');
    this.toTestimony();
  }

  toTestimony() { const s = this.s; s.phase = 'testimony'; s.sub = { part: 1 }; s.deadline = Date.now() + PART_MS; }

  nextPart() {
    const s = this.s;
    if (s.sub.part === 1) { s.sub = { part: 2 }; s.deadline = Date.now() + PART_MS; return; }
    s.phase = 'jury'; s.sub = { ballots: {} }; s.deadline = Date.now() + JURY_MS;
  }

  resolveJury() {
    const s = this.s;
    const a = Object.values(s.sub.ballots || {});
    const yes = a.filter(Boolean).length, no = a.length - yes;
    s.juryResult = { yes, no };
    this.toVerdict(no > yes ? 'guilty' : 'free', 'jury');
  }

  pubTally(t) { return Object.entries(t || {}).map(([id, n]) => ({ id, n })).filter(x => x.n > 0).sort((a, b) => b.n - a.n); }

  toVerdict(result, how = 'jury') {
    const s = this.s, g = s.accused, p = this.player(g);
    const hard = this.supreme();
    const v = { guilty: g, partner: s.partner, result, how, hard, tally: this.pubTally(s.tally), jury: how === 'jury' && result !== 'silent' ? s.juryResult : null, face: how === 'faceoff' ? s.faceResult : null, task: null, reel: null };
    if (result === 'guilty') {
      p.conv++;
      if (s.partner && this.player(s.partner)) this.player(s.partner).conv++;
      v.task = this.drawTask(hard);
      v.reel = shuffle(this.taskList(hard).filter(x => x !== v.task)).slice(0, 7).concat(v.task);
    } else if (result === 'free') {
      p.acq++;
      s.nextJudge = g;
    }
    s.history.push({ pos: s.pos, id: this.qcard()?.id ?? 0, group: group(this.qcard() || { cat: 'e', kind: 'x' }), tally: s.tally || {}, guilty: result === 'guilty' ? g : null, result });
    s.verdict = v;
    s.phase = 'verdict'; s.deadline = 0; s.sub = {};
    s.juryResult = null; s.faceResult = null;
  }

  taskList(hard) {
    const pk = PACKAGES.find(p => p.key === this.s.pkg) || PACKAGES[0];
    const field = hard ? 'hard' : 'list';
    return pk.key === 'sega' ? PACKAGES.flatMap(p => p[field]) : pk[field];
  }

  drawTask(hard = false) {
    const s = this.s;
    const list = this.taskList(hard);
    let avail = list.filter(x => !s.used.includes(x));
    if (!avail.length) { s.used = s.used.filter(x => !list.includes(x)); avail = list.slice(); }
    const x = pickRandom(avail);
    s.used.push(x);
    return x;
  }

  // ---------- olek telefonidele ----------
  view(pid) {
    const s = this.s;
    const on = this.onlineIds();
    const c = s.pos >= 0 && s.pos < s.deck.length ? this.card() : null;
    const qc = c && this.qcard();
    const players = s.players.map(p => ({ id: p.id, name: p.name, conv: p.conv, acq: p.acq, honor: p.honor, silence: p.silence, online: on.has(p.id) }));
    const b = this.ballots();
    const eligible = this.voters().map(p => p.id);
    const pub = {
      phase: s.phase, players, pos: s.pos, total: s.deck.length, deadline: s.deadline,
      pkg: s.pkg, judge: s.judge, mod: c ? this.mod() : null, online: players.filter(p => p.online).length,
      voted: eligible.filter(id => id in b), waiting: eligible.filter(id => !(id in b)),
      accused: s.accused, partner: s.partner, supreme: c ? this.supreme() : false, honor: c ? this.isHonor() : false,
      card: c && { id: c.id, q: c.q, st: c.st || null, title: c.title || null, kind: c.kind || null, heat: qc.kind ? c.heat : qc.heat, cat: group(qc.kind ? c : qc), catName: CAT_NAMES[group(qc.kind ? c : qc)] },
      question: c ? this.question() : '',
      charter: s.charter,
    };
    if (s.phase === 'const') {
      const ids = (on.size ? s.players.filter(p => on.has(p.id)) : s.players).map(p => p.id);
      const vals = ids.map(id => s.cv[id] || { heat: DEF_HEAT, len: DEF_LEN });
      const heat = Math.round(median(vals.map(v => v.heat)) || DEF_HEAT), len = Math.round((median(vals.map(v => v.len)) || DEF_LEN) / 15) * 15;
      pub.preview = { heat, len, ...planGame(heat, len, s.players.length) };
    }
    const sub = s.sub || {};
    if (s.phase === 'faceoff') pub.sub = { cands: sub.cands, stage: sub.stage };
    if (s.phase === 'cross') pub.sub = { asker: sub.asker, target: sub.target };
    if (s.phase === 'testimony') pub.sub = { part: sub.part };
    if (s.phase === 'vote' && 'yes' in sub) pub.sub = { yes: sub.yes, total: sub.total };
    if (s.verdict) pub.verdict = s.verdict;
    const p = this.player(pid);
    const me = p && {
      id: p.id, silence: p.silence,
      cv: s.phase === 'const' ? s.cv[pid] || { heat: DEF_HEAT, len: DEF_LEN, pkg: null, ready: false } : null,
      vote: s.phase === 'vote' ? s.votes[pid] ?? null : ['confess', 'jury', 'faceoff'].includes(s.phase) ? (pid in (sub.ballots || {}) ? sub.ballots[pid] : null) : null,
    };
    return { t: 'state', now: Date.now(), s: pub, me };
  }

  broadcast() {
    const info = JSON.stringify({
      t: 'info', levels: HEAT_LEVELS, maxPlayers: MAX_PLAYERS,
      packages: PACKAGES.map(p => {
        const src = p.key === 'sega' ? PACKAGES.filter(x => x.list.length) : [p];
        return { key: p.key, name: p.name, theme: p.theme, sample: p.key === 'sega' ? src.map(x => x.list[0]) : p.list.slice(0, 3), count: src.reduce((a, x) => a + x.list.length, 0), hardSample: src[0].hard[0], hardCount: src.reduce((a, x) => a + x.hard.length, 0) };
      }),
    });
    for (const ws of this.sockets()) {
      const id = (ws.deserializeAttachment() || {}).id;
      try { ws.send(info); ws.send(JSON.stringify(this.view(id))); } catch {}
    }
  }
}
