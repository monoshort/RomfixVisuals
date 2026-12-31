import sys,shutil,os
src,dst=sys.argv[1],sys.argv[2]
os.makedirs(dst,exist_ok=True)
for f in os.listdir(src):
    if os.path.isfile(os.path.join(src,f)): shutil.copy(os.path.join(src,f),dst)
p=os.path.join(dst,'app.js'); s=open(p).read()
hook='''  window.__rf = { get values(){return values}, set values(v){values=v}, get mk(){return materiaalKeuze}, set mk(v){materiaalKeuze=v},
    setWap:function(f,o){wapeningFund=f;wapeningOgv=o}, getWap:function(){return [wapeningFund,wapeningOgv]}, render:render, excelInvoer:excelInvoer, invalidate:invalidateCalcCache, selectLayer:selectLayer, prof:profielConstructieMpa, kaal:profielKaalMpa };
  loadPreset("roadbase");
  var uitLink'''
old='  loadPreset("roadbase");\n  var uitLink'
assert old in s
open(p,'w').write(s.replace(old,hook,1)); print('ok',dst)
