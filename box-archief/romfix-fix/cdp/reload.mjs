import {launch} from './cdp.mjs';
const dir=process.argv[2]; const b=await launch(9100+Math.floor(Math.random()*300));
const base='http://127.0.0.1:8731/'+dir+'/index.html';
await b.goto(base);
await b.evalJs('(()=>{const rf=window.__rf;rf.values.eOndergrond=30;rf.values.ogvDikte=80;rf.values.funderingBasis=180;rf.invalidate();rf.render();return 1})()');
// simulate share: navigator.share/clipboard may fail in headless; stub prompt
await b.evalJs('(()=>{window.prompt=()=>null;try{navigator.share=undefined}catch(e){};document.getElementById("btnShare").click();return 1})()');
await new Promise(r=>setTimeout(r,800));
const urlAfterShare=await b.evalJs('location.href');
console.log('url na Link delen:', urlAfterShare.slice(0,90));
await b.evalJs('location.reload(),1'); await new Promise(r=>setTimeout(r,1500));
console.log('na herladen eOndergrond/ogv/fund:', await b.evalJs('JSON.stringify([window.__rf.values.eOndergrond,window.__rf.values.ogvDikte,window.__rf.values.funderingBasis])'));
// open a share link, then reload
const share=await b.evalJs('(()=>{const rf=window.__rf;rf.values.eOndergrond=30;rf.values.ogvDikte=80;rf.invalidate();rf.render();return 1})()');
const link=await b.evalJs('(()=>{const u=new URL(location.href);return 1})()');
b.close(); process.exit(0);
