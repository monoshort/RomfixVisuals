#!/usr/bin/env node
/** Wat de rekenketen moet doen als een 150 mm-cel niet in de laag past. */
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
      B14: 0,
      C13: 150,
      C14: 150,
      C15: 30,
      F13: "vrij",
      E19: 4,
      E20: 1,
      D20: 0,
      B20: 0,
    },
    extra
  );
}

const kaal = computeRomfixWerkboek(laag({ B13: 50, B19: 0, D19: 0 }));
const grid = computeRomfixWerkboek(laag({ B13: 50, B19: 50, D19: 5 }));
const celNep = computeRomfixWerkboek(laag({ B13: 50, B19: 50, D19: 10 }));
const past = computeRomfixWerkboek(laag({ B13: 150, B19: 150, D19: 10 }));

ok("50 mm blijft 50 mm", grid.state.B13 === 50);
ok(
  "geogrid op 50 mm is stijver dan kaal",
  grid.output.E13 > kaal.output.D13,
  grid.output.E13 + " > " + kaal.output.D13
);
ok(
  "geen cel-SIF 10 op een laag van 50 mm",
  grid.output.E13 < celNep.output.E13,
  grid.output.E13 + " < " + celNep.output.E13
);
ok(
  "cel van 150 mm in 150 mm telt wel",
  past.output.E13 > grid.output.E13,
  "150=" + past.output.E13 + " grid50=" + grid.output.E13
);
ok("alleen een cel die niet past is kaal", kaal.output.E13 === kaal.output.D13);

const lichtGrid = computeRomfixWerkboek(
  laag({
    B13: 200,
    B13Licht: 50,
    C13Licht: 50,
    B19: 150,
    D19: 5,
    sifLicht: 5,
  })
);
const lichtCel = computeRomfixWerkboek(
  laag({
    B13: 200,
    B13Licht: 50,
    C13Licht: 50,
    B19: 150,
    D19: 5,
    sifLicht: 10,
    lichtWapMm: 50,
  })
);
ok("dunne lichte laag blijft 50 mm", lichtGrid.state.B27 === 50, "B27=" + lichtGrid.state.B27);
ok(
  "grid op de lichte laag is lager dan een cel-SIF",
  lichtGrid.state.C27 < lichtCel.state.C27,
  lichtGrid.state.C27 + " < " + lichtCel.state.C27
);

console.log("done");
