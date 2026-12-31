// alleen lezen
import fs from 'fs'; import os from 'os';
const dir=os.homedir()+'/telegram/js/';
const { mk } = await import(dir+'lib.mjs');
const pend=JSON.parse(fs.readFileSync(dir+'pending.json','utf8'));
const c=mk(pend.dc, fs.readFileSync(dir+'authed.session','utf8')); await c.connect();
const ds=await c.getDialogs({limit:300});
const hits=ds.filter(x=>/paul|schmal|small|romfix|grok/i.test((x.name||x.title||'')));
for(const d of hits){
  console.log('=== DIALOG:', d.name||d.title, '| type:', d.isUser?'user':d.isGroup?'group':'channel');
  const msgs=await c.getMessages(d.entity,{limit:150});
  for(const m of msgs.reverse()){
    if(m.date < Date.parse('2026-10-25T00:00:00+01:00')/1000) continue;
    const t=new Date(m.date*1000).toLocaleString('nl-NL',{timeZone:'Europe/Amsterdam'});
    let who=m.out?'Bernt':(m.sender?.firstName? (m.sender.firstName+' '+(m.sender.lastName||'')):(d.name||''));
    let txt=(m.message||'').replace(/\n/g,' ');
    if(m.media){ const a=(m.media.document?.attributes||[]).find(a=>a.fileName); txt+=' ['+m.media.className+(a?' '+a.fileName:'')+']'; }
    console.log(m.id+' '+t+' | '+who+': '+txt.slice(0,400));
  }
}
await c.disconnect().catch(()=>{}); process.exit(0);
