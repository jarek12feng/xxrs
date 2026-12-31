import assert from "node:assert/strict";
import { writeFileSync, appendFileSync } from "node:fs";
import { run } from "../high-1229/play";
import { dispatch, validState, type State } from "../../../src/core";
import { readiness } from "../../../src/combat/game";
import { lineageAccess } from "../../../src/combat/lineage-arts";
import { combatTools } from "../../../src/equipment";
import { mainTraining, techniqueCombatProfile } from "../../../src/techniques";
import { highView } from "../../../src/high-realms/rules";

const schools = ["blade", "spring", "breath"] as const;
type School = (typeof schools)[number];
const seeds = [
  63211, 33041, 56231, 35971, 89519, 47819, 52127, 10003, 78253, 69433, 78111,
  71633, 41857, 54671, 33911, 66301, 93782, 45217,
];
const file =
  "docs/verification/school-audit-1231/base" +
  (process.argv.includes("after") ? "-after" : "-replay") +
  ".csv";
writeFileSync(
  file,
  "seed,route,realm,source,name,month,focus,tries,herbs,seedIn,roll,hp,maxHp,enemy,root,wisdom,sense,mastery,study,foundation,support,tools,lineage,damageBase,armorBase,main,loss,turns,hidden,damage,incoming,healing,actions\n",
);

// Equal familiarity in the three isolated replays. No training or technique
// changes to the campaign. Keep every item, lesson and old decision.
function prepare(s: State, route: School) {
  const copy = structuredClone(s);
  assert.equal(copy.journey.main, route);
  assert.equal(copy.growth.training[route], 2);
  assert.equal(copy.estate?.art, 0);
  assert(!copy.estate?.forge && !copy.treasures.rare?.bonded);
  assert.equal(copy.high!.auto, "style");
  assert.equal(copy.high!.useHerbs, false);
  for (const id of schools) {
    if (!copy.journey.known.includes(id)) copy.journey.known.push(id);
    copy.growth.training[id] = 2;
  }
  return copy;
}

function fight(base: State, main: School) {
  let s = structuredClone(base);
  s.journey.main = main;
  assert(validState(s));
  assert.deepEqual(s.high!.duel, base.high!.duel);
  assert.deepEqual(readiness(s), readiness(base));
  const c = techniqueCombatProfile(s);
  assert(c.mainActive && c.main === main && mainTraining(s) === 2);
  let damage = 0,
    incoming = 0,
    healing = 0,
    hidden = 0;
  const actions: string[] = [];
  while (s.high!.duel) {
    assert(actions.length < 64);
    const step = s.qiJourney.volume!.step;
    const auto = highView(s).list.find((a) => a.id === "auto");
    assert(auto && !auto.blocked);
    if (!auto.advice) hidden++;
    const next = dispatch(s, {
      type: "volume",
      action: "auto",
      step,
      id: "audit-" + step,
    });
    assert.notEqual(next, s);
    const log = next.qiJourney.volume!.last.split("末招 · ").at(-1)!;
    const m = log.match(/破敌 (\d+)\s+承伤 (\d+)(?:\s+回气 (\d+))?/);
    assert(m, log);
    damage += +m[1]!;
    incoming += +m[2]!;
    healing += Number(m[3] ?? 0);
    actions.push(
      (auto.advice ? "" : "?") + log.split(" · ")[0]!.replace(/·.*/, ""),
    );
    s = next;
  }
  const loss = s.high!.losses - base.high!.losses;
  assert.equal(s.high!.wins - base.high!.wins + loss, 1);
  assert(validState(s));
  return {
    loss,
    turns: actions.length,
    hidden,
    damage,
    incoming,
    healing,
    actions: actions.join("/"),
  };
}

function route(seed: number, route: School) {
  let after = false;
  const seen = new Set<string>();
  const rows: string[] = [];
  let check: { losses: number; remaining: number } | undefined;
  const result = run(
    route,
    seed,
    "friend",
    (s, action) => {
      if (action === "skipAuction") after = true;
      if (!after) return;
      const v = s.high!,
        d = v.duel;
      if (check && !d) {
        assert.equal(check.losses, v.losses);
        assert.equal(check.remaining, 0);
        check = undefined;
      }
      if (!d) return;
      assert.equal(action, "auto");
      const key = d.source + "/" + d.name;
      if (!seen.has(key)) {
        seen.add(key);
        assert.equal(d.turn, 0);
        const base = prepare(s, route);
        const power = readiness(s, 1);
        const fields = [
          seed,
          route,
          s.realm,
          d.source,
          d.name,
          s.month,
          v.focus,
          v.tries,
          s.herbs,
          s.seed,
          d.roll,
          d.hp,
          d.maxHp,
          d.enemy,
          s.root,
          s.wisdom,
          s.sense,
          s.mastery,
          s.study,
          s.foundation,
          s.journey.support,
          combatTools(s).join("/"),
          Object.values(lineageAccess(s)).filter(Boolean).join("/"),
          power.damage,
          power.armor,
        ];
        for (const main of schools) {
          const f = fight(base, main);
          if (route === main)
            check = { losses: v.losses + f.loss, remaining: f.turns };
          const record = [...fields, main, ...Object.values(f)];
          assert(!record.some((x) => /[,\r\n]/.test(String(x))));
          rows.push(record.join(","));
        }
      }
      if (check) check.remaining--;
    },
    { auction: ["skipAuction"] },
    (s, p) => {
      if (p.v.duel) return;
      const ready = (id: string) =>
        p.list.some((a) => a.id === id && !a.blocked);
      if (s.conclave.method === "still" && ready("mindMethod"))
        return "mindMethod";
      if (s.outerSea.method === "clear" && ready("method")) return "method";
    },
  );
  assert.equal(result.end, "ascend");
  assert(!check && seen.size > 0);
  appendFileSync(file, rows.join("\n") + "\n");
  console.log(seed, route, seen.size, result.month, result.losses);
}

for (const seed of seeds) for (const school of schools) route(seed, school);
