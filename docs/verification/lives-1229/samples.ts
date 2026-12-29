import { createGame } from "../../../src/world";
import { advanceLives } from "../../../src/high-realms/life-month";
import { readFileSync } from "node:fs";
for (const file of ["trade", "sea", "keys"]) {
  const s0 = JSON.parse(
    readFileSync("/tmp/life-blade-" + file + ".json", "utf8"),
  );
  const o: Record<string, number[]> = {};
  for (let i = 17; i < 81; i++) {
    const s = structuredClone(s0),
      l = s.high.lives;
    s.birthSeed = i;
    if (file === "trade") {
      l.frost.lastNeedle = s.month;
      s.high.marks.push("tradedShell");
    }
    if (file === "keys") {
      l.student.golden = s.month - 120;
      l.student.mission = "away";
      l.student.back = s.month + 6;
    }
    for (let j = 1; j <= (file === "keys" ? 6 : 300); j++) {
      s.month++;
      advanceLives(s, (seed) => createGame("游", "wood", seed));
    }
    const k =
      file === "trade"
        ? l.frost.attempts + "/" + l.frost.waves
        : file === "keys"
          ? l.student.mission
          : l.lamp.attempts + "/" + l.lamp.stage;
    o[k] ??= [];
    o[k].push(i);
  }
  console.log(
    file,
    Object.fromEntries(
      Object.entries(o).map(([x, y]) => [x, [y.length, y[0]]]),
    ),
  );
}
