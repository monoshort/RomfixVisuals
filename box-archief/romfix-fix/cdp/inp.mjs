import {launch} from './cdp.mjs';
import fs from 'fs';
const sc={values:{funderingBasis:500,ogvDikte:50,eFundering:60,eOgv:100,eOndergrond:10,eDruklaag:400,eLichtFundering:60,wapTypeFund:"grid_only",sifFundering:5,wapTypeLicht:"grid_cell",sifLicht:10,wapTypeOgv:"none",funderingModus:"vast",druklaagAan:true,geenDruklaag:false,lichtMateriaalAan:true,druklaagDikte:150,rcelHoogte:200,maaiveldMm:150},mk:{eFundering:"Puimsteen",eDruklaag:"Menggranulaat",eOgv:"Zand",eOndergrond:""}};
const b=await launch(9900);
await b.goto('http://127.0.0.1:8731/test-work/index.html');
const res=await b.evalJs('(()=>{const s='+JSON.stringify(sc)+';const rf=window.__rf;Object.assign(rf.values,s.values);rf.mk=Object.assign({},rf.mk,s.mk);rf.setWap(true,false);rf.render();return JSON.stringify({gew:rf.excelInvoer(true,false,false),ong:rf.excelInvoer(false,false,false),kaal:rf.excelInvoer(false,false,true)})})()');
fs.writeFileSync('/workspace/romfix-fix/cdp/paul-inputs.json',res); console.log(res.slice(0,1500));
b.close(); process.exit(0);
