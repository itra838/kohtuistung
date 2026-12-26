const ws=new WebSocket(process.argv[2]);let me,last='',cnt=0,phases={};
const send=m=>ws.send(JSON.stringify(m));
ws.onopen=()=>send({t:'join',name:'Üksik'});
ws.onmessage=e=>{const m=JSON.parse(e.data);
 if(m.t==='you'){me=m.id;send({t:'reset',force:true});return;}
 if(m.t==='err'){console.log('ERR',m.msg);}
 if(m.t!=='state')return;const s=m.s,ph=s.phase,key=ph+s.pos+s.players.length+JSON.stringify(m.me.vote)+(s.sub?JSON.stringify(s.sub):'');
 if(key===last)return;last=key;phases[ph]=(phases[ph]||0)+1;
 setTimeout(()=>{
 if(ph==='lobby'){ const o=s.players.filter(p=>p.id!==me); if(o.length){o.forEach(p=>send({t:'kick',target:p.id}));return;} if(cnt++)return; console.log('mängijaid',s.players.length); send({t:'start'});}
 else if(ph==='const'){send({t:'pkg',key:'sega'});send({t:'len',key:process.env.LEN||'short'});}
 else if(ph==='vote'){ if(s.mod==='judge'||true)send({t:'vote',target:me});}
 else if(ph==='confess')send({t:'confess',v:true});
 else if(ph==='tie'||ph==='partner')send({t:'pick',target:me});
 else if(ph==='verdict')send({t:'act',a:s.verdict.supreme?'hard':'accept'});
 else if(ph==='speech')send({t:'speechDone'});
 else if(['penalty','special','cross'].includes(ph))send({t:'next',pos:s.pos});
 else if(ph==='end'){console.log('LÕPP, kaarte',s.total,'faasid',JSON.stringify(phases));send({t:'leave'});setTimeout(()=>process.exit(0),300);}
 },20);};
setTimeout(()=>{console.log('KINNI',last,JSON.stringify(phases));process.exit(1)},120000);
