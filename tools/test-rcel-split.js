#!/usr/bin/env node
/** R'Cel 100/150/200 — zelfde model als app.js cellFillSplit. Een te hoge cel wordt niet ingekort. */
const OVERHOOGTE_GEWAP_MAX = 150;
const RCEL_HOOGTE_KEUZES = [100, 150, 200];

function cellFillSplit(layerMm, rcelHoogte) {
  const laag = Math.max(0, Number(layerMm) || 0);
  const product = RCEL_HOOGTE_KEUZES.indexOf(rcelHoogte) >= 0 ? rcelHoogte : 150;
  const past = product > 0 && product <= laag;
  const cell = past ? product : 0;
  const fill = past ? Math.max(0, laag - cell) : 0;
  const fillGew = Math.min(fill, OVERHOOGTE_GEWAP_MAX);
  const fillOng = Math.max(0, fill - OVERHOOGTE_GEWAP_MAX);
  return { product, cell, fillGew, fillOng, wapMm: cell + fillGew, past };
}

function bands(split) {
  const out = [];
  if (split.fillOng > 0) out.push(["ongew. boven", split.fillOng]);
  if (split.fillGew > 0) out.push(["vulling", split.fillGew]);
  if (split.cell > 0) out.push(["R'Cel", split.cell]);
  return out;
}

function ok(name, cond, detail) {
  console.log((cond ? "OK  " : "FAIL") + " " + name + (detail ? " — " + detail : ""));
  if (!cond) process.exitCode = 1;
}

const s200 = cellFillSplit(350, 200);
ok("200 in 350: cel 200", s200.cell === 200, String(s200.cell));
ok("200 in 350: vulling 150", s200.fillGew === 150, String(s200.fillGew));
ok("200 in 350: geen ongew. boven", s200.fillOng === 0, String(s200.fillOng));
ok("200 in 350: gewapend 350", s200.wapMm === 350);
ok("200 in 350: volgorde vulling+cel", bands(s200).map((b) => b[0]).join("+") === "vulling+R'Cel");

const s150 = cellFillSplit(350, 150);
ok("150 in 350: cel 150", s150.cell === 150);
ok("150 in 350: vulling 150", s150.fillGew === 150);
ok("150 in 350: ongew. 50", s150.fillOng === 50);
ok("150 in 350: drie banden", bands(s150).length === 3);

const s100 = cellFillSplit(350, 100);
ok("100 in 350: cel 100", s100.cell === 100);
ok("100 in 350: vulling 150", s100.fillGew === 150);
ok("100 in 350: ongew. 100", s100.fillOng === 100);

const dun = cellFillSplit(80, 200);
ok("laag dunner dan cel: geen cel", dun.cell === 0 && dun.past === false, String(dun.cell));
ok("laag dunner: geen nep-vulling", dun.fillGew === 0 && dun.wapMm === 0);
ok("geen R'Cel-band", bands(dun).length === 0);

const vijftig = cellFillSplit(50, 150);
ok("50 mm en cel 150: geen cel", vijftig.cell === 0 && vijftig.past === false);

const netniet = cellFillSplit(100, 150);
ok("100 mm en cel 150: geen cel", netniet.cell === 0);

const precies = cellFillSplit(150, 150);
ok("150 op 150: cel past", precies.cell === 150 && precies.wapMm === 150 && precies.past === true);

const pas = cellFillSplit(200, 200);
ok("laag=cel 200: alleen cel", pas.cell === 200 && pas.fillGew === 0 && bands(pas).length === 1);

function ruimte(layerMm, rcelHoogte) {
  const s = cellFillSplit(layerMm, rcelHoogte);
  if (!s.past) return "past-niet";
  const fill = Math.max(0, layerMm - s.cell);
  if (fill < 100) return "geen-overhoogte";
  return "ok";
}

ok("150 in 120: past niet", ruimte(120, 150) === "past-niet");
ok("100 in 120: geen overhoogte", ruimte(120, 100) === "geen-overhoogte");
ok("100 in 200: ruimte", ruimte(200, 100) === "ok");
ok("150 in 250: ruimte", ruimte(250, 150) === "ok");
ok("150 in 200: geen overhoogte", ruimte(200, 150) === "geen-overhoogte");

console.log("done");
