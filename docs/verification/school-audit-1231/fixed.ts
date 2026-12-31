// args: pre-change checkpoint directory and output CSV. Checkpoints come from
// the previous duels.ts immediately after its three receiveCompanion calls.
import { strict as assert } from "node:assert";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { dispatch, type State } from "../../../src/core";
import { readiness } from "../../../src/combat/game";
import { grantTechnique } from "../../../src/techniques";

const mains = ["blade", "spring", "breath"] as const;
const seeds = [
  63211, 33041, 56231, 35971, 89519, 47819, 52127, 10003, 78253,
  69433, 78111, 71633, 41857, 54671, 33911, 66301, 93782, 45217,
];
const rows = ["route,seed,realm,source,name,main,active,loss,turns"];
for (const route of mains) {
  for (const seed of seeds) {
    const data = readFileSync(join(process.argv[2]!, route + seed + ".json"), "utf8");
    for (const base of JSON.parse(data) as State[]) {
      const d = base.high!.duel!;
      assert.equal(d.turn, 0);
      assert.equal(base.birthSeed, seed);
      assert.equal(base.journey.main, route);
      for (const main of mains) {
        for (const active of [null, "case", "drum", "banner"] as const) {
          if (active && main !== route) continue;
          let s = structuredClone(base);
          s.estate!.forge!.active = active;
          if (!active) {
            for (const id of mains) {
              grantTechnique(s, id);
              s.growth.training[id] = 2;
            }
            s.journey.main = main;
          }
          assert.deepEqual(readiness(s), readiness(base));
          let turns = 0;
          while (s.high!.duel) {
            const step = s.qiJourney.volume!.step;
            const next = dispatch(s, { type: "volume", id: "test-" + step, step, action: "auto" });
            assert(next !== s && ++turns <= 12);
            s = next;
          }
          const loss = s.high!.losses - base.high!.losses;
          assert.equal(loss + s.high!.wins - base.high!.wins, 1);
          rows.push([route, seed, base.realm, d.source, d.name, main, active ?? "none", loss, turns].join(","));
        }
      }
    }
  }
  console.log(route, rows.length - 1);
}
writeFileSync(process.argv[3]!, rows.join("\n") + "\n");
