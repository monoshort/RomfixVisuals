import sys
for v in ['orig','work']:
    p=f'/workspace/romfix-fix/test-{v}/app.js'
    s=open(f'/workspace/romfix-fix/{v}/app.js').read()
    hook='''  window.__rf = { get values(){return values}, set values(v){values=v}, get mk(){return materiaalKeuze}, set mk(v){materiaalKeuze=v},
    setWap:function(f,o){wapeningFund=f;wapeningOgv=o}, getWap:function(){return [wapeningFund,wapeningOgv]}, render:render, excelInvoer:excelInvoer, buildPrintReport:buildPrintReport, buildPdfBlob:buildPdfBlob };
  loadPreset("roadbase");
  var uitLink'''
    old='  loadPreset("roadbase");\n  var uitLink'
    assert old in s, v
    s=s.replace(old,hook,1)
    open(p,'w').write(s)
    print('ok',v)
