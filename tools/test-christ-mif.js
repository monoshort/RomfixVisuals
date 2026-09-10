#!/usr/bin/env node
const { computeRomfixWerkboek } = require("../public/excel-exact.js");
const { lookupMif } = require("../public/mif-tables.js");

function ok(name, cond, detail) {
  console.log((cond ? "OK  " : "FAIL") + " " + name + (detail ? " — " + detail : ""));
  if (!cond) process.exitCode = 1;
}

const base = {
  sheet: "capping",
  B12: 80,
  B13: 250,
  B14: 300,
  C13: 150,
  C14: 150,
  C15: 50,
  B19: 300,
  B20: 300,
  D19: 10,
  D20: 10,
  E19: 4.5,
  E20: 4.8,
  F13: "vrij",
};

const vrij = computeRomfixWerkboek(base);
const vastSif10 = computeRomfixWerkboek(Object.assign({}, base, { F13: "vast", D19: 10 }));
const vastSifOff = computeRomfixWerkboek(Object.assign({}, base, { F13: "vast", D19: 99.9 }));

ok("vast: D13 = C13 (In = W)", vastSifOff.output.D13 === 150, "D13=" + vastSifOff.output.D13);
ok(
  "vast + SIF 99.9: C26 volgt MIF×C13, niet SIF×ondergrond",
  vastSifOff.state.C26 === Math.round(Math.min(99.9 * vastSifOff.state.D27, 4.5 * 150)),
  "C26=" + vastSifOff.state.C26 + " MIF*C13=" + Math.round(4.5 * 150)
);
ok(
  "vast + SIF 99.9 geeft hogere of gelijke C26 dan SIF 10",
  vastSifOff.state.C26 >= vastSif10.state.C26,
  "off=" + vastSifOff.state.C26 + " sif10=" + vastSif10.state.C26
);
ok("vrij D13 is Austroads-keten, niet vast C13", vrij.output.D13 !== 150, "D13=" + vrij.output.D13);

const mifZacht = lookupMif("grid_cell", 40, 75);
const mifStijfOnder = lookupMif("grid_cell", 120, 75);
const mifStijfInfill = lookupMif("grid_cell", 40, 200);
ok("MIF stijgt als ondergrond stijver wordt", mifStijfOnder.mif > mifZacht.mif, mifZacht.mif + " → " + mifStijfOnder.mif);
ok("MIF daalt als ongewapende capping stijver wordt", mifStijfInfill.mif < mifZacht.mif, mifZacht.mif + " → " + mifStijfInfill.mif);
ok("MIF is niet vast 4,50 bij andere E", mifZacht.mif !== 4.5 || mifStijfInfill.mif !== 4.5, "zacht=" + mifZacht.mif);

console.log("done");
