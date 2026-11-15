import { readFileSync, writeFileSync } from "node:fs";
import { type State } from "../src/core";
import {
  foundationPower,
  foundationExchange,
} from "../src/foundation-journey/combat";
import { foundationArts } from "../src/foundation-journey/combat-arts";
import { expectedMove } from "../src/foundation-journey/tactics";
import { challenges } from "../src/foundation-journey/content";
import { resolveTurn, type CombatArt, type Move } from "../src/combat";
const baseline = JSON.parse(
  readFileSync(
    "docs/foundation-completion-20261113/normal-save-month1240.json",
    "utf8",
  ),
) as State;
const rows = [];
for (const main of ["blade", "breath", "spring"] as const)
  for (const equipment of ["sword", "vial"] as const)
    for (const target of ["rank4", "estate", "deer"] as const)
      for (const policy of [
        "basic-tell",
        "art-combination",
        "repeat-attack",
      ] as const) {
        const s = structuredClone(baseline);
        s.journey.main = main;
        s.growth.training[main] = 2;
        s.foundationJourney.inheritance = "none";
        s.journey.support = "guard";
        s.herbs = 6;
        s.journey.equipped = equipment;
        s.journey.relics[equipment] = 2;
        s.treasures.equipped = ["bell"];
        s.treasures.owned.bell = 1;
        const max = foundationPower(s).hp;
        s.foundationJourney.duel = {
          ruleset: 2,
          id: target,
          hp: max,
          enemy: challenges[target].hp,
          turn: 0,
          effect: "none",
          aid: false,
        };
        let loss = 0,
          heal = 0,
          result = "ongoing";
        const actions: string[] = [];
        for (let i = 0; i < 12; i++) {
          const d = s.foundationJourney.duel;
          let move: Move =
              policy === "repeat-attack" ? "strike" : expectedMove(s),
            art: CombatArt | undefined;
          if (policy === "art-combination") {
            const desired =
              d.effect === "guard"
                ? main === "breath"
                  ? "qiWave"
                  : "swordRush"
                : main === "spring" && target === "deer"
                  ? "springBind"
                  : "bellWard";
            const a = foundationArts(s).find(
              (a) => a.id === desired && !a.error,
            );
            if (a) {
              move = a.move;
              art = a.id;
            }
          }
          const p = foundationExchange(s, move, art)!;
          const r = resolveTurn(d, p, { turnLimit: 12, resolution: "journey" });
          actions.push(art ?? move);
          Object.assign(d, r.battle);
          d.effect = move;
          s.herbs -= r.herbs;
          loss += r.incoming;
          heal += r.healing;
          result = r.outcome;
          if (result !== "ongoing") break;
        }
        rows.push({
          main,
          equipment,
          target,
          policy,
          outcome: result,
          turns: actions.length,
          hp: s.foundationJourney.duel.hp,
          damageTaken: loss,
          healing: heal,
          herbs: 6 - s.herbs,
          actions,
        });
      }
writeFileSync(
  "docs/combat-forms-20261113/comparison.json",
  JSON.stringify(rows, null, 2) + "\n",
);
console.log(
  rows
    .map(
      (r) =>
        `${r.main}/${r.equipment}/${r.target}/${r.policy}: ${r.outcome} ${r.turns}合 余${r.hp} 耗草${r.herbs}`,
    )
    .join("\n"),
);
