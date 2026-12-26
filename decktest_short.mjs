import { CARDS, buildDeck } from './kohtuistung/src/data.js';
const by = Object.fromEntries(CARDS.map(c=>[c.id,c]));
for (const len of ['full','short']) {
  let bad=0, fallback=0, sizes=new Set();
  for (let r=0;r<600;r++){
    const d=buildDeck(Math.random,len); const N=d.length; sizes.add(N); const h=d.map(id=>by[id].heat);
    if (new Set(d).size!==N){bad++;continue}
    if (d.join()===CARDS.map(c=>c.id).join()) {fallback++;continue}
    if (len==='short' && d.some(id=>!by[id].kind&&by[id].heat===1)) {bad++;continue}
    for(let i=0;i<N;i++){
      const c=by[d[i]];
      if(i<15&&c.heat>5) {bad++;break}
      if(c.heat>=7 && [1,2].some(k=>i+k<N&&h[i+k]>4)) {bad++;break}
      if(c.kind){const nx=d.slice(i+1,i+8).some(x=>by[x].kind); if(nx){bad++;break}}
      if(i===N-1&&c.heat>3){bad++;break}
    }
  }
  const d=buildDeck(Math.random,len);
  console.log(len,'suurus',[...sizes].join(','),'vigu',bad,'varuvariant',fallback);
  console.log('  '+d.map(id=>by[id].kind?'E':by[id].heat).join(' '));
}
