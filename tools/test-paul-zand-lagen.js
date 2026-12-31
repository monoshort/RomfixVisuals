#!/usr/bin/env node
const { computeRomfixWerkboek } = require("../public/excel-exact.js");

function ok(name, cond, detail) {
  console.log((cond ? "OK  " : "FAIL") + " " + name + (detail ? " — " + detail : ""));
  if (!cond) process.exitCode = 1;
}

function laag(extra) {
  return Object.assign(
    {
      sheet: "roadbase",
      B12: 0,
      F13: "vrij",
      D19: 5,
      D20: 5,
      E19: 1.51,
      E20: 1.51,
    },
    extra
  );
}

const zandUit = computeRomfixWerkboek(
  laag({ B13: 0, B14: 200, C13: 100, C14: 100, C15: 30, B19: 0, B20: 0, D20: 0 })
);
const zandGrid = computeRomfixWerkboek(
  laag({
    B13: 0,
    B14: 200,
    C13: 100,
    C14: 100,
    C15: 30,
    B19: 0,
    B20: 200,
    gridInZandOgv: true,
  })
);
const zandDun = computeRomfixWerkboek(
  laag({
    B13: 0,
    B14: 50,
    C13: 100,
    C14: 100,
    C15: 30,
    B19: 0,
    B20: 50,
    gridInZandOgv: true,
  })
);
const puinGrid = computeRomfixWerkboek(
  laag({ B13: 0, B14: 100, C13: 150, C14: 150, C15: 30, B19: 0, B20: 100 })
);

ok(
  "grid in zand 200 mm blijft ongewapend",
  zandGrid.output.E14 === zandUit.output.D14 && zandGrid.output.E14 < 100,
  "E14=" + zandGrid.output.E14 + " ongew=" + zandUit.output.D14
);
ok(
  "grid in zand 50 mm volgt de dikte",
  zandDun.output.E14 < zandGrid.output.E14,
  "50=" + zandDun.output.E14 + " 200=" + zandGrid.output.E14
);
ok(
  "grid in puin blijft SIF",
  puinGrid.output.E14 === 150,
  "E14=" + puinGrid.output.E14
);

const een = computeRomfixWerkboek(
  laag({ B13: 100, B14: 0, C13: 150, C14: 150, C15: 100, B19: 0, B20: 0, D19: 0, D20: 0 })
);
const split = computeRomfixWerkboek(
  laag({
    B13: 50,
    B14: 50,
    C13: 150,
    C14: 150,
    C15: 100,
    B19: 0,
    B20: 0,
    D19: 0,
    D20: 0,
    lagenZelfdeMateriaal: true,
  })
);
const splitOud = computeRomfixWerkboek(
  laag({ B13: 50, B14: 50, C13: 150, C14: 150, C15: 100, B19: 0, B20: 0, D19: 0, D20: 0 })
);
ok(
  "50+50 puin = 100 mm in één laag",
  split.output.D13 === een.output.D13,
  "split=" + split.output.D13 + " een=" + een.output.D13 + " oud=" + splitOud.output.D13
);
ok("de som wijkt af van de oude keten", split.output.D13 !== splitOud.output.D13);

const anders = computeRomfixWerkboek(
  laag({ B13: 50, B14: 50, C13: 150, C14: 100, C15: 100, B19: 0, B20: 0, D19: 0, D20: 0 })
);
const andersVlag = computeRomfixWerkboek(
  laag({
    B13: 50,
    B14: 50,
    C13: 150,
    C14: 100,
    C15: 100,
    B19: 0,
    B20: 0,
    D19: 0,
    D20: 0,
    lagenZelfdeMateriaal: true,
  })
);
ok(
  "verschillend materiaal blijft de oude keten",
  andersVlag.output.D13 === anders.output.D13,
  "D13=" + andersVlag.output.D13
);

const gridEen = computeRomfixWerkboek(
  laag({ B13: 100, B14: 0, C13: 150, C14: 150, C15: 30, B19: 100, B20: 0, D20: 0 })
);
const gridSplit = computeRomfixWerkboek(
  laag({
    B13: 50,
    B14: 50,
    C13: 150,
    C14: 150,
    C15: 30,
    B19: 50,
    B20: 50,
    lagenZelfdeMateriaal: true,
  })
);
ok(
  "grid op dezelfde puin telt één keer",
  gridSplit.output.E13 === gridEen.output.E13,
  "split=" + gridSplit.output.E13 + " een=" + gridEen.output.E13
);

const licht = computeRomfixWerkboek(
  laag({
    B12: 225,
    B13: 450,
    B14: 250,
    C13: 150,
    C14: 150,
    C15: 105,
    B19: 300,
    B20: 150,
    D19: 5,
    D20: 10,
    E19: 2.8,
    E20: 3.8,
    B13Licht: 100,
    C13Licht: 50,
    sifLicht: 10,
    mifLicht: 4.5,
    lagenZelfdeMateriaal: true,
  })
);
ok("druklaag-split blijft SIF op de lichte laag", licht.state.B27 === 100 && licht.state.C27 > 50, "B27=" + licht.state.B27 + " C27=" + licht.state.C27);
