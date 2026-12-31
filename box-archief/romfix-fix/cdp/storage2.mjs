import {launch} from './cdp.mjs';
const url=process.argv[2]; const b=await launch(9200+Math.floor(Math.random()*300));
await b.send('Runtime.enable');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await b.goto(url); await sleep(2000);
const hook=await b.evalJs('!!window.__rf');
const rapport=async(t)=>{
 console.log('--',t,'url',await b.evalJs('location.href'));
 console.log('   localStorage',await b.evalJs('JSON.stringify(Object.entries(localStorage))'),'sessionStorage',await b.evalJs('JSON.stringify(Object.keys(sessionStorage))'));
 console.log('   indexedDB',await b.evalJs('indexedDB.databases().then(d=>JSON.stringify(d.map(x=>x.name)))'),'caches',await b.evalJs('window.caches?caches.keys().then(k=>JSON.stringify(k)):"n/a"'));
 console.log('   startscherm',await b.evalJs('!document.getElementById("start-gate").hidden'),'| taal',await b.evalJs('document.documentElement.lang'),'| kop',await b.evalJs('document.querySelector(".visual-col-label").innerText.replace(/\\n/g," ")'));
 if(hook) console.log('   waarden',await b.evalJs('JSON.stringify([__rf.values.eOndergrond,__rf.values.ogvDikte,__rf.values.funderingBasis,__rf.getWap()])'));
};
await rapport('eerste lading');
await b.evalJs('(async()=>{localStorage.setItem("junk","1");localStorage.setItem("romfix-lang","de");sessionStorage.setItem("romfix-start",JSON.stringify({project:"Oud",user:"Oud"}));sessionStorage.setItem("romfix-export","{}");await new Promise(r=>{const q=indexedDB.open("junkdb");q.onsuccess=()=>{q.result.close();r()};q.onerror=r});if(window.caches)await (await caches.open("junkcache")).put("/x",new Response("x"));return 1})()');
await b.evalJs('location.reload(),1'); await sleep(2500);
await rapport('na rommel + herladen');
console.log('JS-fouten',b.events.filter(e=>e.method==="Runtime.exceptionThrown").map(e=>e.params.exceptionDetails.text).join(';')||0);
b.close(); process.exit(0);