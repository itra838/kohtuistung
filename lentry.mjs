import { CARDS } from './kohtuistung/src/data.js';
import * as D from './kohtuistung/src/data.js';
// proovib erinevaid lühema paki koostisi otse tryDecki loogikaga, kopeerides buildDecki
const src = (await import('fs')).readFileSync('./kohtuistung/src/data.js','utf8');
const body = src.slice(src.indexOf('function tryDeck'));
const tryDeck = new Function('CARDS', body + '; return tryDeck;')(CARDS);
for (const [k1,k2] of [[0,10],[0,12],[0,14],[0,16],[3,10],[5,8]]) {
  let ok=0;
  for (let r=0;r<200;r++){
    const pick=(h,k)=>CARDS.filter(c=>!c.kind&&c.heat===h).sort(()=>Math.random()-.5).slice(0,k);
    const pool=CARDS.filter(c=>c.kind||c.heat>=3).concat(pick(1,k1),pick(2,k2));
    let d=null; for(let a=0;a<200&&!d;a++) d=tryDeck(Math.random,pool.slice());
    if(d) ok++;
  }
  console.log('hull1',k1,'hull2',k2,'kaarte',51+k1+k2,'õnnestus',ok,'/200');
}
