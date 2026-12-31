import fs from 'fs';
const a=JSON.parse(fs.readFileSync('result-test-orig.json')),b=JSON.parse(fs.readFileSync('result-test-work.json'));
function wd(x,y){ const A=x.split(/ \| /),B=y.split(/ \| /); const out=[]; const n=Math.max(A.length,B.length); for(let i=0;i<n;i++) if(A[i]!==B[i]) out.push([A[i],B[i]]); return out;}
for(const k of ['vrij_basis','vrij_druk','vast_zonderdruk','paul_gew']){
  console.log('==',k,'print-verschillen:');
  for(const [x,y] of wd(a[k].print,b[k].print).slice(0,14)) console.log('   -',x,'\n   +',y);
}
// pdf: normaliseer datum/tijd
const norm=s=>s.replace(/\d{1,2}-\d{1,2}-\d{4}, \d{2}:\d{2}:\d{2}/g,'T').replace(/\/CreationDate[^>]*/,'').replace(/\s+/g,' ');
for(const k of Object.keys(a)){ console.log(k,'pdf gelijk na datumnormalisatie:',norm(a[k].pdf)===norm(b[k].pdf),' print gelijk na datumnorm:',norm(a[k].print)===norm(b[k].print)); }
