const oldM=require('./orig/excel-exact.js'), newM=require('./work/excel-exact.js');
const I=require('./cdp/paul-inputs.json');
const pct=(a,b)=>Math.round((b-a)/a*100);
const run=(m,i)=>m.computeRomfixWerkboek(i).output;
const o={ong:run(oldM,I.kaal),gew:run(oldM,I.gew)}, n={ong:run(newM,I.kaal),gew:run(newM,I.gew)};
console.log('Paul, exacte invoer uit de app (E19=1,07; lichtWapMm 350; D19 99,9 in Vast)');
console.log('  VOOR: ongewapend kop (E13 kaal)',o.ong.E13,'| gewapend kop (E13)',o.gew.E13,'| pct',pct(o.ong.E13,o.gew.E13)+'%');
console.log('  NA  : ongewapend kop (E13 kaal)',n.ong.E13,'| gewapend kop (E13)',n.gew.E13,'| pct',pct(n.ong.E13,n.gew.E13)+'%','| ingevoerd (C13)',n.gew.eIngevoerd);
console.log('  ondergrond-verbetering D14/E14 voor:',o.ong.D14,o.gew.E14,' na:',n.ong.D14,n.gew.E14);
const so=oldM.computeRomfixWerkboek(I.gew).state, sn=newM.computeRomfixWerkboek(I.gew).state;
console.log('  s.E25 gewapend voor/na (moet gelijk):',so.E25,sn.E25,'| C26',so.C26,sn.C26,'| C27',so.C27,sn.C27);
console.log('  hele state identiek voor/na (gewapend-run):',JSON.stringify(so)===JSON.stringify(sn));
const ko=oldM.computeRomfixWerkboek(I.kaal).state,kn=newM.computeRomfixWerkboek(I.kaal).state;
console.log('  hele state identiek voor/na (kale run):',JSON.stringify(ko)===JSON.stringify(kn), '| kale E25', kn.E25);
// zonder wapening: gewapend-run = ongewapend-run
const nw=run(newM,I.ong), ow=run(oldM,I.ong);
console.log('  Paul zonder wapening  VOOR: ong',ow.E13,'gew',ow.E13,'| NA: ong',nw.E13,'gew',nw.E13);
// Vrij-regressie: Paul zelfde opbouw met F13 vrij en niet-bindende druklaag
for(const [naam,mod] of [['Vrij, druklaag steenslag 150 (E=150)',{F13:'vrij',C13:150}],['Vrij, puimsteen enkel',{F13:'vrij',B13Licht:0,C13:60}]]){
  const g=Object.assign({},I.gew,mod), k=Object.assign({},I.kaal,mod);
  const a=[oldM.computeRomfixWerkboek(g),oldM.computeRomfixWerkboek(k)], b=[newM.computeRomfixWerkboek(g),newM.computeRomfixWerkboek(k)];
  const strip=x=>{const o={...x.output};delete o.eIngevoerd;return JSON.stringify([o,x.state])};
  console.log('Regressie',naam,'-> output+state identiek:',strip(a[0])===strip(b[0])&&strip(a[1])===strip(b[1]),'| E13 gew',a[0].output.E13,b[0].output.E13,'| E13/D13 kaal',a[1].output.E13,b[1].output.E13,a[1].output.D13,b[1].output.D13);
}
