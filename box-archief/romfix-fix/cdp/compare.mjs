import {launch} from './cdp.mjs';
import fs from 'fs';
const base={values:{}, mk:{}, wap:[false,false]};
const S={
 paul_gew:{title:"Paul: Vast, menggranulaat150+puimsteen350, wapening fund AAN",
  values:{funderingBasis:500,ogvDikte:50,eFundering:60,eOgv:100,eOndergrond:10,eDruklaag:400,eLichtFundering:60,wapTypeFund:"grid_only",sifFundering:5,wapTypeLicht:"grid_cell",sifLicht:10,wapTypeOgv:"none",funderingModus:"vast",druklaagAan:true,geenDruklaag:false,lichtMateriaalAan:true,druklaagDikte:150,rcelHoogte:200,maaiveldMm:150},
  mk:{eFundering:"Puimsteen",eDruklaag:"Menggranulaat",eOgv:"Zand",eOndergrond:""},wap:[true,false]},
 paul_ong:{title:"Paul: zelfde opbouw, wapening UIT",ref:'paul_gew',wap:[false,false]},
 vrij_druk:{title:"Vrij: puimsteen350 + druklaag steenslag150 (niet bindend), wapening aan",ref:'paul_gew',
  values:{eDruklaag:150,funderingModus:"vrij"}, mk:{eDruklaag:"Steenslag/steenmengsels"}, wap:[true,false]},
 vrij_druk_uit:{title:"Vrij: zelfde, wapening uit",ref:'vrij_druk',wap:[false,false]},
 vrij_basis:{title:"Vrij: default steenslag 250 / ogv 250 (roadbase preset), fund wapening aan",values:{ogvDikte:250,eOndergrond:105},wap:[true,false]},
 vrij_basis_uit:{title:"Vrij: default, wapening uit",ref:'vrij_basis',wap:[false,false]},
 vrij_basis_ogv:{title:"Vrij: default, fund+ogv wapening aan",ref:'vrij_basis',wap:[true,true]},
 vast_zonderdruk:{title:"Vast zonder druklaag: menggranulaat 300 als fundering, wapening aan",values:{funderingBasis:300,ogvDikte:0,eFundering:400,eOndergrond:30,wapTypeFund:"grid_cell",funderingModus:"vast"},mk:{eFundering:"Menggranulaat"},wap:[true,false]},
 vast_zonderdruk_uit:{title:"Vast zonder druklaag, wapening uit",ref:'vast_zonderdruk',wap:[false,false]},
};
function resolve(k){const s=S[k]; if(!s.ref) return s; const r=resolve(s.ref); return {title:s.title,values:Object.assign({},r.values,s.values||{}),mk:Object.assign({},r.mk,s.mk||{}),wap:s.wap||r.wap};}
const dir=process.argv[2]; const out={};
for(const k of Object.keys(S)){
  const sc=resolve(k);
  const b=await launch(9400+Math.floor(Math.random()*500));
  await b.goto('http://127.0.0.1:8731/'+dir+'/index.html');
  const res=await b.evalJs('(()=>{const s='+JSON.stringify(sc)+';const rf=window.__rf;Object.assign(rf.values,s.values);rf.mk=Object.assign({},rf.mk,s.mk);rf.setWap(s.wap[0],s.wap[1]);rf.render();'+
   'rf.buildPrintReport();const pr=document.getElementById("print-report");'+
   'const tbl=[...document.querySelectorAll("table")].map(t=>t.innerText.replace(/\\s+/g," ")).join(" ## ");'+
   'return {summary:document.getElementById("pakket-summary").innerText.replace(/\\n/g," | "),table:tbl,print:pr?pr.innerText.replace(/\\n+/g," | "):"",'+
   'tuple:null}})()');
  // pdf
  let pdf='';
  try{ pdf=await b.evalJs('(async()=>{const bl=window.__rf.buildPdfBlob(); const blob=(bl&&bl.then)?await bl:bl; const buf=await blob.arrayBuffer(); const u=new Uint8Array(buf); let s=""; for(let i=0;i<u.length;i++){const c=u[i]; s+=(c>=32&&c<127)?String.fromCharCode(c):" ";} return s})()'); }catch(e){pdf='ERR '+String(e).slice(0,200)}
  res.pdf=pdf; res.title=sc.title; out[k]=res; b.close();
}
fs.writeFileSync('/workspace/romfix-fix/cdp/result-'+dir+'.json',JSON.stringify(out,null,1));
console.log('klaar',dir,Object.keys(out).length);
process.exit(0);
