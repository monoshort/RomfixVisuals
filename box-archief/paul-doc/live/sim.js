const {computeRomfixWerkboek:c}=require('./excel-exact.js');
function run(label,o){ const r=c(o); console.log(label, JSON.stringify(r.output), 'E25',r.state.E25,'D51',r.state.D51,'G46',r.state.G46,'C25-27',r.state.C25,r.state.C26,r.state.C27,'B25-27',r.state.B25,r.state.B26,r.state.B27); }
for (const sheet of ['roadbase','capping']) {
 const base={sheet,B12:90,B13:500,B14:50,C13:400,C14:100,C15:10,B19:0,B20:0,D19:0,D20:10,E19:4.8,E20:10,F13:'vast',B13Licht:350,C13Licht:60,sifLicht:0,mifLicht:0};
 console.log('== sheet',sheet);
 run('ong vast ',base);
 const gew=Object.assign({},base,{B19:150,D19:99.9,sifLicht:10,mifLicht:4.8,lichtWapMm:200});
 run('gew vast ',gew);
 run('gew vrij ',Object.assign({},gew,{F13:'vrij',D19:5}));
 run('ong vrij ',Object.assign({},base,{F13:'vrij'}));
}
