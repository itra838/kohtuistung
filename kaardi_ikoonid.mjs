// Koostab faili kohtuistung/public/ikoonid.js: igale kaardile oma vapikujund.
// Ikoonid: Phosphor Icons (MIT), https://phosphoricons.com
// Kasutus: npm i --no-save @phosphor-icons/core && node kaardi_ikoonid.mjs
// Kui lisad data.js-i uue kaardi või ülesande, lisa siia selle kujund ja käivita skript uuesti.
import { readFileSync, writeFileSync } from 'node:fs';
import { CARDS, PACKAGES } from './kohtuistung/src/data.js';

const DIR = process.argv[2] || 'node_modules/@phosphor-icons/core/assets/duotone';

const QUESTIONS = {
  2: 'device-mobile-slash', 3: 'heart', 4: 'pill', 5: 'wind', 6: 'sketch-logo', 7: 'chats-circle', 8: 'smiley-wink', 9: 'door-open',
  10: 'smiley-sad', 11: 'bandaids', 13: 'mailbox', 14: 'martini', 15: 'folder-lock', 16: 'film-slate', 17: 'cassette-tape', 18: 'mask-sad',
  19: 'money-wavy', 20: 'paper-plane-tilt', 21: 'bed', 22: 'barbell', 23: 'poker-chip', 24: 'magnet-straight', 26: 'television-simple',
  27: 'smiley-angry', 28: 'suitcase-rolling', 29: 'paw-print', 30: 'binoculars', 31: 'siren', 32: 'cloud-moon', 33: 'shopping-bag-open',
  34: 'moon-stars', 35: 'baby-carriage', 36: 'lock-key', 39: 'hand-palm', 40: 'house-line', 41: 'beer-bottle', 42: 'chalkboard-teacher',
  43: 'coins', 45: 'device-mobile', 46: 'hand-heart', 47: 'anchor', 48: 'alarm', 49: 'crown', 50: 'fork-knife', 51: 'key', 55: 'headphones',
  56: 'briefcase', 57: 'lightning', 59: 'trophy', 62: 'hands-praying', 63: 'bomb', 65: 'mask-happy', 68: 'scroll', 69: 'flag', 70: 'sunglasses',
  71: 'fire', 73: 'hoodie', 74: 'storefront', 75: 'heartbeat', 76: 'microphone', 77: 'invoice', 78: 'snowflake', 79: 'skull',
  80: 'tree-evergreen', 81: 'baby', 82: 'detective', 83: 'brandy', 84: 'tip-jar', 85: 'island', 86: 'drop',
  1: 'gift', 44: 'flower-tulip', 53: 'airplane-tilt', 54: 'microphone-stage', 61: 'rocket-launch', 64: 'parachute', 72: 'disco-ball',
  90: 'phone-call', 91: 'sun', 92: 'plant', 93: 'ear', 94: 'smiley', 95: 'eye', 96: 'graduation-cap', 97: 'shooting-star', 98: 'fingerprint',
  99: 'person-arms-spread',
  12: 'gavel', 25: 'handshake', 38: 'question', 52: 'arrows-down-up', 87: 'pencil-line', 67: 'cherries', 88: 'cake', 89: 'thermometer-hot',
};

// Samas järjekorras nagu data.js-i ülesanded.
const TASKS = {
  drama: ['medal music-notes bird door user-switch person-simple-tai-chi carrot megaphone thermometer-cold flower call-bell users-three',
    'chair video-camera film-script church feather newspaper'],
  rahvus: ['cloud-rain broadcast sailboat shopping-cart-simple guitar champagne map-trifold sparkle cloud-fog vinyl-record yarn clock',
    'metronome calendar-star umbrella tag camera translate'],
  keha: ['high-heel person robot signature sock stool footprints coffee meteor soccer-ball cat timer',
    'castle-turret sneaker speaker-hifi couch dress cactus'],
  seltskond: ['puzzle-piece boot balloon thumbs-up book-open image hand-fist piano-keys chat-teardrop-text calendar-heart users flower-lotus',
    'person-simple-run star exam popcorn hands-clapping magic-wand'],
};
const EXTRA = { reegel: 'scales', vaikus: 'chat-slash', oma: 'pencil-simple' };

const names = { ...QUESTIONS, ...EXTRA };
for (const p of PACKAGES.filter(p => p.list.length)) {
  const [list, hard] = TASKS[p.key].map(s => s.split(' '));
  if (list.length !== p.list.length || hard.length !== p.hard.length) throw new Error('Kujundite arv ei klapi: ' + p.key);
  list.forEach((n, i) => { names[p.key + '-' + i] = n; });
  hard.forEach((n, i) => { names[p.key + '-x' + i] = n; });
}
const missing = CARDS.filter(c => !names[c.id]).map(c => c.id);
if (missing.length) throw new Error('Kujund puudub kaartidel: ' + missing);
const all = Object.values(names), dup = all.filter((n, i) => all.indexOf(n) !== i);
if (dup.length) throw new Error('Korduvad kujundid: ' + dup);

const svg = n => readFileSync(DIR + '/' + n + '-duotone.svg', 'utf8').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '').replace(/ opacity="0\.2"/g, ' class="i2"');
writeFileSync(new URL('./kohtuistung/public/ikoonid.js', import.meta.url),
  '// Koostatud skriptiga kaardi_ikoonid.mjs. Ära muuda käsitsi.\n// Phosphor Icons, MIT License, Copyright (c) 2023 Phosphor Icons\nexport const ICONS = {\n' +
  Object.entries(names).map(([k, n]) => JSON.stringify(k) + ':' + JSON.stringify(svg(n))).join(',\n') + '\n};\n');
console.log('Kujundeid:', all.length);
