const oldM=require('./orig/excel-exact.js'), newM=require('./work/excel-exact.js');
const pct=(a,b)=>a>0?Math.round((b-a)/a*100):null;
function pair(name,ongInp,gewInp){
  const o={ong:oldM.computeRomfixWerkboek(ongInp).output,gew:oldM.computeRomfixWerkboek(gewInp).output};
  const n={ong:newM.computeRomfixWerkboek(ongInp).output,gew:newM.computeRomfixWerkboek(gewInp).output};
  const kop=(x,druk)=>({ong:druk?x.ong.E13:x.ong.D13,gew:x.gew.E13});
  const druk=ongInp.B13Licht>0;
  const ko=kop(o,druk),kn=kop(n,druk);
  console.log(name);
  console.log('  VOOR  kop ong',ko.ong,'gew',ko.gew,'pct',pct(ko.ong,ko.gew)+'%','| ogv',o.ong.D14,o.gew.E14);
  console.log('  NA    kop ong',kn.ong,'gew',kn.gew,'pct',pct(kn.ong,kn.gew)+'%','| ogv',n.ong.D14,n.gew.E14,'| ingevoerd',n.gew.eIngevoerd);
  const same=JSON.stringify([o.ong,o.gew].map(x=>({...x,eIngevoerd:0})))===JSON.stringify([n.ong,n.gew].map(x=>({...x,eIngevoerd:0})));
  console.log('  output identiek voor/na:',same);
  return {o,n,same};
}
const pauls={sheet:'roadbase',B12:90,B13:500,B14:50,C13:400,C14:100,C15:10,B19:0,B20:0,D19:0,D20:10,E19:4.8,E20:10,F13:'vast',B13Licht:350,C13Licht:60,sifLicht:0,mifLicht:0};
const paulsG=Object.assign({},pauls,{B19:150,D19:99.9,E19:1.07,sifLicht:10,mifLicht:4.8,lichtWapMm:200});
pair("1. Paul (Vast, menggranulaat 150 + puimsteen 350 R'Cel, zand 50, ondergrond 10)",pauls,paulsG);
// Vast zonder wapening: gewapend == ongewapend
pair("2. Vast, wapening uit (gew-run = ong-run)",pauls,pauls);
// Vrij regressie: puimsteen druklaag-loos, geen menggranulaat
const vrij={sheet:'roadbase',B12:90,B13:300,B14:100,C13:150,C14:100,C15:10,B19:0,B20:0,D19:5,D20:5,E19:4.3,E20:4.3,F13:'vrij'};
pair("3. Vrij, steenslag 300 geen wapening",vrij,vrij);
const vrijG=Object.assign({},vrij,{B19:200,D19:5});
pair("4. Vrij, steenslag 300, wapening fund 200 SIF5",vrij,vrijG);
const vrijOgv=Object.assign({},vrijG,{B20:100});
pair("5. Vrij, + ogv wapening",Object.assign({},vrij),vrijOgv);
const vrijDruk=Object.assign({},pauls,{F13:'vrij'});
pair("6. Vrij met druklaag/licht (Pauls opbouw, modus vrij)",vrijDruk,Object.assign({},paulsG,{F13:'vrij',D19:5}));
// Vast zonder druklaag (menggranulaat fundering 500)
const vastGeenDruk={sheet:'capping',B12:0,B13:300,B14:0,C13:400,C14:100,C15:30,B19:0,B20:0,D19:0,D20:5,E19:4.5,E20:4.5,F13:'vast'};
pair("7. Vast zonder druklaag, menggranulaat 300 op 30 MPa, wapening uit",vastGeenDruk,vastGeenDruk);
pair("8. Vast zonder druklaag, met wapening 200 mm",vastGeenDruk,Object.assign({},vastGeenDruk,{B19:200,D19:99.9}));
