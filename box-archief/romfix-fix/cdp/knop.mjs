import {launch} from './cdp.mjs';
const url=process.argv[2]; const b=await launch(9600+Math.floor(Math.random()*300));
await b.send('Runtime.enable');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
for (const [w,h] of [[1280,800],[390,844]]){
  await b.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<500});
  await b.goto(url); await sleep(1800);
  console.log(w+'px knop:', await b.evalJs('(()=>{const e=document.getElementById("btnNieuw");const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return JSON.stringify({tekst:e.innerText,zichtbaar:r.width>0&&r.height>0&&cs.display!=="none"&&cs.visibility!=="hidden",inBeeld:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,top:Math.round(r.top),bg:cs.backgroundColor})})()'));
}
await b.send('Emulation.clearDeviceMetricsOverride');
await b.goto(url); await sleep(1500);
for (const l of ['en','da','de','pap','nl']){ await b.evalJs('document.querySelector(".lang-btn[data-lang=\\"'+l+'\\"]").click(),1'); await sleep(300); console.log('  ',l,await b.evalJs('document.getElementById("btnNieuw").innerText')); }
const hook=await b.evalJs('!!window.__rf');
// rommel + afwijkende berekening
await b.evalJs('history.replaceState(null,"",location.pathname+"?r=oud"),1');
await b.evalJs('(async()=>{localStorage.setItem("junk","1");sessionStorage.setItem("romfix-start","{}");sessionStorage.setItem("x","y");await new Promise(r=>{const q=indexedDB.open("junkdb");q.onsuccess=()=>{q.result.close();r()};q.onerror=r});if(window.caches)await (await caches.open("junkcache")).put("/x",new Response("x"));'+(hook?'__rf.values.eOndergrond=30;__rf.values.ogvDikte=80;__rf.values.funderingBasis=180;__rf.invalidate();__rf.render();':'')+'return 1})()');
console.log('voor klik: ls',await b.evalJs('localStorage.length'),'ss',await b.evalJs('sessionStorage.length'),'idb',await b.evalJs('indexedDB.databases().then(d=>d.length)'),'caches',await b.evalJs('caches.keys().then(k=>k.length)'),hook?'waarden '+await b.evalJs('JSON.stringify([__rf.values.eOndergrond,__rf.values.ogvDikte,__rf.values.funderingBasis])'):'');
let asked=0; await b.evalJs('window.confirm=()=>{window.__asked=1;return true};document.getElementById("btnNieuw").click(),1');
await sleep(3500);
console.log('na klik: url',await b.evalJs('location.href'));
console.log('  localStorage',await b.evalJs('JSON.stringify(Object.entries(localStorage))'),'sessionStorage',await b.evalJs('JSON.stringify(Object.keys(sessionStorage))'),'idb',await b.evalJs('indexedDB.databases().then(d=>JSON.stringify(d.map(x=>x.name)))'),'caches',await b.evalJs('caches.keys().then(k=>JSON.stringify(k))'));
console.log('  kop',await b.evalJs('document.querySelector(".visual-col-label").innerText.replace(/\\n/g," ")'), hook?'waarden '+await b.evalJs('JSON.stringify([__rf.values.eOndergrond,__rf.values.ogvDikte,__rf.values.funderingBasis,__rf.getWap()])'):'');
// annuleren laat alles staan
await b.evalJs('localStorage.setItem("blijf","1");window.confirm=()=>false;document.getElementById("btnNieuw").click(),1'); await sleep(800);
console.log('annuleren: blijft staan',await b.evalJs('localStorage.getItem("blijf")'));
console.log("JS-fouten",b.events.filter(e=>e.method==="Runtime.exceptionThrown").map(e=>JSON.stringify(e.params.exceptionDetails).slice(0,400)).join(';')||0);
b.close(); process.exit(0);