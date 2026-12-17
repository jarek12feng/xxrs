import { expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import { migrateSave, type State } from "../src/core";
import { openShadow, shadowBeat, shadowStroke, shadowOptions, type Stroke } from "../src/field-signs/shadow-duel";
import { masters, type Master } from "../src/field-signs/masters";
import { combatArts, type CombatArt } from "../src/combat";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";
import { conclavePlayer } from "../tools/conclave-checkpoint";
import lamp from "../docs/nascent-completion-20261120/normal-lamp-complete.json";

const tactics = ["read", "arts", "strike", "guard", "discern"] as const;
function measure(s: State, foe: Master, strategy: (typeof tactics)[number], grass: number) {
  let r = openShadow(s, foe, true);
  r.herbs = grass;
  const path: Stroke[] = [];
  while (r.outcome === "ongoing") {
    const expected = shadowBeat(r).move;
    const art =
      strategy === "arts" &&
      shadowOptions(s, r).find(
        (a) =>
          !a.error &&
          Object.hasOwn(combatArts, a.id) &&
          combatArts[a.id as CombatArt].move === expected &&
          ["springBind", "swordRush", "qiWave", "vialStream"].includes(a.id),
      );
    const stroke = art ? art.id : strategy === "read" || strategy === "arts" ? expected : strategy;
    path.push(stroke);
    r = shadowStroke(s, r, stroke)!;
  }
  return [r.outcome, r.battle.turn, r.battle.hp, r.battle.maxHp, grass - r.herbs, path.join(" ")] as const;
}

// Controlled projections, not player saves. Match the starting resources per opponent.
it("三境等投入试招，读招有胜路，简单重复同一招不能包打三境", () => {
  const gold = conclavePlayer();
  gold.arrive();
  const profiles = {
    qiu: journeyCheckpoint("male", true, "wood", "blade"),
    gu: gold.state,
    seal: migrateSave(lamp),
  };
  const rows = ["foe,main,relic,preparation,policy,outcome,turns,hp,maxHp,herbsUsed,actions"];
  for (const foe of Object.keys(masters) as Master[]) {
    for (const main of ["spring", "breath", "blade"] as const) {
      for (const tool of ["sword", "vial"] as const) {
        for (const prep of ["normal", "low", "strong", "dry", "injured"]) {
          const s = structuredClone(profiles[foe]);
          s.journey.known = [main, "guard"];
          s.journey.main = main;
          s.journey.equipped = tool;
          s.journey.relics = { sword: 0, vial: 0 };
          s.journey.relics[tool] = prep === "strong" ? 2 : 1;
          s.foundationJourney.inheritance = main;
          Object.assign(s.growth.training, { spring: 0, blade: 0, breath: 0, [main]: prep === "low" ? 1 : 2 });
          s.qiJourney.traces = ["wakeShard", "splitCone", "seedShell"];
          s.injury = prep === "injured" ? 2 : 0;
          for (const strategy of tactics) {
            const result = measure(s, foe, strategy, prep === "dry" ? 0 : 3);
            rows.push([foe, main, tool, prep, strategy, ...result].join(","));
            if (prep === "normal" && strategy === "read")
              expect.soft(result[0], [foe, main, tool].join("/")).toBe("win");
            if (prep === "dry") expect(result[4]).toBe(0);
            if (prep === "normal" && strategy !== "read" && strategy !== "arts")
              expect.soft(result[0], [foe, main, tool, strategy].join("/")).toBe("loss");
          }
        }
      }
    }
  }
  if (process.env.XXRS_MASTER_MATRIX) writeFileSync(process.env.XXRS_MASTER_MATRIX, rows.join("\n") + "\n");
});
