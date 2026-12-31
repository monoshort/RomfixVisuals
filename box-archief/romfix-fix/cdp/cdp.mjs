import { spawn } from 'child_process';
export async function launch(port=9333){
  const ch=spawn('google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir=/tmp/rf-chrome-'+port,'about:blank'],{stdio:'ignore'});
  let ws;
  for(let i=0;i<50;i++){ await new Promise(r=>setTimeout(r,200)); try{ const l=await (await fetch('http://127.0.0.1:'+port+'/json')).json(); const p=l.find(x=>x.type==='page'); if(p){ ws=new WebSocket(p.webSocketDebuggerUrl); await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej}); break;} }catch(e){} }
  let id=0; const pend=new Map(); const events=[];
  ws.onmessage=m=>{const d=JSON.parse(m.data); if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id)} else events.push(d)};
  const send=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
  const evalJs=async(expr)=>{const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true}); if(r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0,500)); return r.result.result.value};
  const goto=async(url)=>{await send('Page.enable'); await send('Page.navigate',{url}); await new Promise(r=>setTimeout(r,1500));};
  const close=()=>{try{ws.close()}catch(e){} ch.kill()};
  return {send,evalJs,goto,close,events};
}
