const {computeRomfixWerkboek:c}=require('./excel-exact.js');
const base={sheet:'roadbase',B12:90,B13:500,B14:50,C13:400,C14:100,C15:10,B19:150,B20:0,D19:99.9,D20:10,E19:4.8,E20:10,F13:'vast',B13Licht:350,C13Licht:60,sifLicht:10,mifLicht:4.8,lichtWapMm:200};
for (const sheet of ['roadbase','capping']) for (const D19 of [5,99.9]) for (const E19 of [1.07,1.5,2,2.5,3,4.8]) for (const F13 of ['vast','vrij']) {
 const r=c(Object.assign({},base,{sheet,D19,E19,F13})); const s=r.state;
 if (Math.abs(s.C26-428)<8 || Math.abs(s.C27-100)<3) console.log(sheet,D19,E19,F13,'C26',s.C26,'C27',s.C27,'out',JSON.stringify(r.output));
}
const r=c(base); console.log(Object.keys(r.state).filter(k=>/^[A-G](1[0-9]|2[0-9]|3[0-9]|4[0-9])$/.test(k)).map(k=>k+'='+r.state[k]).join(' '));
