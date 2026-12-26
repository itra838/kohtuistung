import { CARDS, buildDeck } from './kohtuistung/src/data.js';
const by = Object.fromEntries(CARDS.map(c=>[c.id,c]));
let bad=0, fallback=0;
for (let r=0;r<600;r++){
  const d=buildDeck(); const h=d.map(id=>by[id].heat);
  if (new Set(d).size!==86||d.length!==86){bad++;continue}
  if (d.join()===CARDS.map(c=>c.id).join()) fallback++;
  for(let i=0;i<86;i++){
    const c=by[d[i]];
    if(i<15&&c.heat>5) {bad++;break}
    if(c.heat>=7 && [1,2].some(k=>i+k<86&&h[i+k]>4)) {bad++;break}
    if(c.kind){const nx=d.slice(i+1,i+8).some(x=>by[x].kind); if(nx){bad++;break}}
    if(i===85&&c.heat>3){bad++;break}
  }
}
const d=buildDeck(); console.log('bad',bad,'fallback',fallback); console.log(d.map(id=>by[id].kind?'E':by[id].heat).join(' '));
