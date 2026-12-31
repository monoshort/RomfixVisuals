#!/usr/bin/env node
const { computeRomfixWerkboek } = require("../public/excel-exact.js");

function ok(name, cond, detail) {
  console.log((cond ? "OK  " : "FAIL") + " " + name + (detail ? " — " + detail : ""));
  if (!cond) process.exitCode = 1;
}

const ghost = computeRomfixWerkboek({
  sheet: "capping",
  B12: 180,
  B13: 300,
  B14: 0,
  C13: 150,
  C14: 150,
  C15: 100,
  B19: 150,
  B20: 200,
  D19: 5,
  D20: 7.6,
  E19: 2.4,
  E20: 4.5,
  F13: "vrij",
});

ok("B14=0: geen B28", ghost.state.B28 === 0, "B28=" + ghost.state.B28);
ok("B14=0: geen B29 ghost-tussenlaag", ghost.state.B29 === 0, "B29=" + ghost.state.B29);
ok("B14=0: geen B30", ghost.state.B30 === 0, "B30=" + ghost.state.B30);
ok("B14=0: D14 is ondergrond", ghost.output.D14 === 100, "D14=" + ghost.output.D14);

const withOgv = computeRomfixWerkboek({
  sheet: "capping",
  B12: 180,
  B13: 300,
  B14: 200,
  C13: 150,
  C14: 150,
  C15: 30,
  B19: 300,
  B20: 200,
  D19: 10,
  D20: 10,
  E19: 4.5,
  E20: 4.8,
  F13: "vrij",
});
ok("B14=200: B29 is 200", withOgv.state.B29 === 200, "B29=" + withOgv.state.B29);
