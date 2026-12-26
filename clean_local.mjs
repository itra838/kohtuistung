const ws=new WebSocket(process.argv[2]);let me,done=false;
ws.onopen=()=>ws.send(JSON.stringify({t:'join',name:'Mari'}));
ws.onmessage=e=>{const m=JSON.parse(e.data);
 if(m.t==='you'){me=m.id;ws.send(JSON.stringify({t:'reset',force:true}));}
 if(m.t==='state'&&m.s.phase==='lobby'&&!done&&me){const o=m.s.players.filter(p=>p.id!==me);if(o.length)o.forEach(p=>ws.send(JSON.stringify({t:'kick',target:p.id})));else{done=true;ws.send(JSON.stringify({t:'leave'}));}}
 if(m.t==='forget'){process.exit(0);}};
setTimeout(()=>process.exit(1),15000);
