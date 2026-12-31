import {launch} from './cdp.mjs';
export const pauls = {
 values:{constructieType:"beton-fund",bovenToplaag:"klinkers",bovenKlinkers:50,bovenBedding:"straatzand",bovenStraatzand:40,bovenDikte:90,
  funderingBasis:500,overhoogte:0,ogvDikte:50,eFundering:60,eOgv:100,eOndergrond:10,eDruklaag:400,eLichtFundering:60,
  wapTypeFund:"grid_only",sifFundering:5,wapTypeLicht:"grid_cell",sifLicht:10,wapTypeOgv:"none",funderingModus:"vast",
  druklaagAan:true,geenDruklaag:false,lichtMateriaalAan:true,druklaagDikte:150,rcelHoogte:200,maaiveldMm:150},
 mk:{eFundering:"Puimsteen",eDruklaag:"Menggranulaat",eOgv:"Zand",eOndergrond:""},
 wap:[true,false]};
export async function run(dir,scen){
  const b=await launch(9340+Math.floor(Math.random()*500));
  await b.goto('http://127.0.0.1:8731/'+dir+'/index.html');
  await b.evalJs('(()=>{const s='+JSON.stringify(scen)+';Object.assign(window.__rf.values,s.values);window.__rf.mk=Object.assign({},window.__rf.mk,s.mk);window.__rf.setWap(s.wap[0],s.wap[1]);window.__rf.render();return 1})()');
  await new Promise(r=>setTimeout(r,500));
  const out=await b.evalJs('JSON.stringify({summary:document.getElementById("pakket-summary").innerText, wap:window.__rf.getWap()})');
  return {b,out:JSON.parse(out)};
}
if (process.argv[1].endsWith('scen.mjs')){
  const {b,out}=await run(process.argv[2]||'test-orig',pauls);
  console.log(out.summary);
  console.log(await b.evalJs('[...document.querySelectorAll("table")].map(t=>t.id+"|"+t.className+"|"+t.innerText.slice(0,80).replace(/\\n/g," ")).join("\\n")'));
  b.close(); process.exit(0);
}
