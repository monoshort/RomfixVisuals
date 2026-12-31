import {launch} from './cdp.mjs';
const res={};
for (const dir of ['test-cur','test-new']){
 const b=await launch(9700+Math.floor(Math.random()*200)); await b.goto('http://127.0.0.1:8731/'+dir+'/index.html');
 res[dir]=JSON.parse(await b.evalJs(`(()=>{const rf=window.__rf;const out=[];
 for(const eo of [10,30,105]) for(const og of [0,80,200]) for(const fb of [180,300]) for(const w of [[false,false],[true,false],[false,true],[true,true]]){
  Object.assign(rf.values,{eOndergrond:eo,ogvDikte:og,funderingBasis:fb,eFundering:150,eOgv:(og===200?100:150)});
  rf.mk.eOgv=og===200?"Zand":"Steenslag/steenmengsels";
  rf.setWap(w[0],w[1]);rf.invalidate();rf.render();
  const p=rf.prof(w[0],w[1]),k=rf.kaal();const xi=rf.excelInvoer(false,true,false);out.push([eo,og,fb,w.join('/'),p.fund,p.ogv,k.fund,k.ogv,xi.B14,xi.B20,xi.C14,xi.D20,xi.gridInZandOgv]);}
 return JSON.stringify(out)})()`));
 b.close();
}
let same=0,diff=[];
res['test-cur'].forEach((a,i)=>{const n=res['test-new'][i]; if(JSON.stringify(a)===JSON.stringify(n)) same++; else diff.push(a.slice(0,4).join(' ')+' oud fund '+a[4]+' nieuw '+n[4]+' kaal '+n[6]+' | '+n.slice(8).join(' '));});
console.log('gelijk',same,'anders',diff.length); console.log(diff.join('\n'));
const lower=res['test-new'].filter(r=>r[3]!=='false/false'&&r[4]<r[6]); console.log('nieuw: gewapend fund < kaal:',lower.map(r=>r.join(' ')).join(' ; ')||'geen');
const lowerOld=res['test-cur'].filter(r=>r[3]!=='false/false'&&r[4]<r[6]); console.log('oud: gewapend fund < kaal:',lowerOld.length);
process.exit(0);
