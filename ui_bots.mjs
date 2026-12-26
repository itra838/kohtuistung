const URL='ws://127.0.0.1:8787/ws';
const mk=(name,first)=>{const ws=new WebSocket(URL);let id;ws.onopen=()=>ws.send(JSON.stringify({t:'join',name}));
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.t==='you'){id=m.id;if(first)ws.send(JSON.stringify({t:'reset',force:true}));}
if(m.t!=='state'||!m.me)return;const s=m.s;
if(s.phase==='const'&&!m.me.vote)ws.send(JSON.stringify({t:'pkg',key:'drama'}));
if(s.phase==='vote'&&!m.me.vote&&s.mod!=='judge'){const t=s.players.find(p=>p.name==='Tester')||s.players[0];ws.send(JSON.stringify({t:'vote',target:t.id}));}
if(s.phase==='appeal'&&m.me.vote==null)ws.send(JSON.stringify({t:'appeal',v:false}));
if(s.phase==='confess'&&m.me.vote==null)ws.send(JSON.stringify({t:'confess',v:true}));
}};
mk('Mari',true);setTimeout(()=>mk('Jaan'),500);
setTimeout(()=>process.exit(0),15*60*1000);
