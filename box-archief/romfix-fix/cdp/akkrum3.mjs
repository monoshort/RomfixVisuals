import {run,pauls} from './scen.mjs';
for (const dir of ['test-cur','test-new']){
 const {b}=await run(dir,pauls);
 await b.evalJs('(()=>{window.__rf.selectLayer("boven");window.__rf.invalidate();window.__rf.render();return 1})()');
 await new Promise(r=>setTimeout(r,400));
 const h=await b.evalJs('document.querySelector(".visual-col-label").innerText.replace(/\\n/g," | ")+" || "+document.getElementById("pakket-summary").innerText.replace(/\\n/g," ")');
 const t=await b.evalJs('document.querySelector("table").innerText');
 const errs=b.events.filter(e=>e.method==="Runtime.exceptionThrown").length;
 console.log(dir,'|',h,'| errors',errs); console.log(t.split("\n").filter(l=>/MPa|Fund|Druk|Puim|Onder/.test(l)).slice(0,10).join("\n"));
 b.close();
}
process.exit(0);
