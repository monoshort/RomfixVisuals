import {run,pauls} from './scen.mjs';
const {b,out}=await run('test-orig',pauls);
console.log(await b.evalJs('JSON.stringify({v:window.__rf.values,mk:window.__rf.mk})'));
b.close(); process.exit(0);
