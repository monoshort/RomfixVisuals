import {run,pauls} from './scen.mjs';
const dir=process.argv[2];
const {b,out}=await run(dir,pauls);
console.log(await b.evalJs('document.body.innerText.split("\\n").filter(l=>/MPa|stijfheid|Stijfheid|×|%/i.test(l)).join("\\n")'));
console.log('--- tabel');
console.log(await b.evalJs('document.querySelector("table").innerText'));
b.close(); process.exit(0);
