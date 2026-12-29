// Run with npx vite-node or bundle with esbuild from the repository root.
import { createPlayerGame } from "../../../src/core";
import { actions } from "../../../src/first-volume/actions";
import { begin, fights } from "../../../src/first-volume/combat";

const results: Record<string, Record<string, number>> = {};
for (const main of ["breath", "blade", "spring"] as const) {
  for (const equip of [null, "vial"] as const) {
    const row: Record<string, number> = {};
    results[main + " " + equip] = row;
    for (const foe of [
      "pei",
      "marten",
      "yan",
      "duan",
      "idol",
      "race",
      "spider",
    ] as const) {
      let n = 0;
      for (let i = 0; i < 100; i++) {
        const s = createPlayerGame(
            "演练",
            "sword",
            (1 + i) * 42831,
            "insightful",
            "male",
          ),
          v = s.qiJourney.volume!;
        s.journey.main = main;
        s.journey.equipped = equip;
        s.qi = 250;
        if (foe === "yan") v.flags.sold = true;
        begin(actions(s), foe);
        for (let k = 0; k < 22 && v.scene === "duel"; k++) {
          const p = actions(s);
          fights(p);
          p.list.find((x) => x.id === "auto")!.run();
        }
        if (v.scene === "duel") throw Error("未结束");
        if (v.loss) n++;
      }
      row[foe] = n;
    }
  }
}
console.table(results);
