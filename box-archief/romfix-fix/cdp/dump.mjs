import {launch} from './cdp.mjs';
const b=await launch();
await b.goto('http://127.0.0.1:8731/test-orig/index.html');
console.log(await b.evalJs('JSON.stringify({v:window.__rf.values,mk:window.__rf.mk,w:window.__rf.getWap()})'));
console.log(await b.evalJs('[...document.querySelectorAll("[id]")].map(e=>e.id).filter(i=>/summ|kpi|pakket|profiel/i.test(i)).join(",")'));
b.close(); process.exit(0);
