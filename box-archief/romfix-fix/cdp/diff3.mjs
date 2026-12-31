import fs from 'fs';
const a=JSON.parse(fs.readFileSync('result-test-orig.json')),b=JSON.parse(fs.readFileSync('result-test-work.json'));
const norm=s=>s.replace(/\d{1,2}-\d{1,2}-\d{4}, \d{2}:\d{2}(:\d{2})?/g,'T').replace(/D:\d+[^)]*\)/g,'D').replace(/\s+/g,' ');
// pdf op tekstniveau: haal (..) Tj strings
const pdfTxt=p=>[...p.matchAll(/\(([^)]*)\)\s*Tj/g)].map(m=>m[1]).join('|');
for(const k of Object.keys(a)){
  const pa=pdfTxt(a[k].pdf),pb=pdfTxt(b[k].pdf);
  console.log(k.padEnd(20),'print gelijk (zonder tijd):',norm(a[k].print)===norm(b[k].print),'| pdf-tekst gelijk (zonder tijd):',norm(pa)===norm(pb),'| pdf Tj-tekens',pa.length);
}
const g=(t,re)=>{const m=t.match(re);return m?m[0]:'-'};
for(const k of ['paul_gew','paul_ong']){
 for(const [n,x] of [['VOOR',a],['NA',b]]){
  console.log(k,n,'| print:',g(x[k].print,/Stijfheid fundering[^S]*/),'| kolomkoppen:',g(x[k].print,/\d+ \/ \d+ MPa/g), '| diff-regel:', g(x[k].print,/Verschil gewapend t\.o\.v\. ongewapend[^T]{0,12}/));
  console.log('      pdf:',norm(pdfTxt(x[k].pdf)).split('|').filter(s=>/Stijfheid fundering|MPa →|→|Verschil gewapend|In \/ W|ingevoerd|Rekenwijze|Vast/.test(s)).join(' ; ').slice(0,500));
 }
}
