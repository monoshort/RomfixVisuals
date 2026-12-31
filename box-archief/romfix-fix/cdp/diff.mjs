import fs from 'fs';
const a=JSON.parse(fs.readFileSync('result-test-orig.json')),b=JSON.parse(fs.readFileSync('result-test-work.json'));
const pick=(t,re)=>{const m=t.match(re);return m?m[0]:null};
for(const k of Object.keys(a)){
  const f=['summary','table','print','pdf'].map(x=>a[k][x]===b[k][x]?'=':'≠');
  console.log(k.padEnd(20),a[k].title);
  console.log('   identiek (summary,table,print,pdf):',f.join(' '));
  console.log('   VOOR:',pick(a[k].summary,/Gewapend t\.o\.v\. ongewapend[^|]*/),'| NA:',pick(b[k].summary,/Gewapend t\.o\.v\. ongewapend[^|]*/));
  const fr=t=>pick(t,/Fundering \+ overhoogte[^#]*?(?=Ondergrond verbetering)/);
  console.log('   tabel VOOR:',(fr(a[k].table)||'').replace(/\s+/g,' ').slice(0,330));
  console.log('   tabel NA  :',(fr(b[k].table)||'').replace(/\s+/g,' ').slice(0,330));
}
