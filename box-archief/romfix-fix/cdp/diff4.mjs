import fs from 'fs';
const a=JSON.parse(fs.readFileSync('result-test-orig.json')),b=JSON.parse(fs.readFileSync('result-test-work.json'));
const pdfTxt=p=>[...p.matchAll(/\(([^)]*)\)\s*Tj/g)].map(m=>m[1]);
for(const [n,x] of [['VOOR',a],['NA',b]]){
  const t=pdfTxt(x.paul_gew.pdf);
  const i=t.findIndex(s=>/^Fundering \+ overhoogte/.test(s)); 
  console.log(n,'pdf tabelrij fundering:',t.slice(i,i+7).join(' | '));
  const j=t.findIndex(s=>/Ongewapende stijfheid In/.test(s)); console.log(n,'pdf In/W:',t.slice(j,j+2).join(' | '));
  const kk=t.map((s,ix)=>[s,ix]).filter(([s])=>/MPa/.test(s)&&/→|\//.test(s)).map(([s])=>s); console.log(n,'pdf MPa-regels met pijl/slash:',kk.slice(0,6).join(' ; '));
}
const t=pdfTxt(b.paul_gew.pdf); console.log(t.filter(s=>/ingevoerd/.test(s)));
