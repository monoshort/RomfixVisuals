import {launch} from './cdp.mjs';
const b=await launch(9333+Math.floor(Math.random()*100));
await b.send('Runtime.enable');
await b.goto('https://geoglobetools.com/?r=test'); await new Promise(r=>setTimeout(r,2500));
console.log('url na laden:', await b.evalJs('location.href'));
console.log('kop:', await b.evalJs('document.querySelector(".visual-col-label").innerText.replace(/\\n/g," | ")'));
console.log('knop:', await b.evalJs('(document.getElementById("btnNieuw")||{}).innerText'));
console.log('JS-fouten:', b.events.filter(e=>e.method==="Runtime.exceptionThrown").length);
b.close(); process.exit(0);