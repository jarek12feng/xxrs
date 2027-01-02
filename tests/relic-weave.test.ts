import { wardSide } from "../src/combat/ward-opening";
import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { solutions } from "../docs/verification/paths-1229/solve";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";
import { gateLegacy, keeperLegacy, weaveStudy } from "../src/high-realms/relic-weave";
import { retreatTerms } from "../src/high-realms/retreat";

const at: Record<string, State> = {};
beforeAll(() => {
  run("blade", 92741, "friend", (s) => {
    const v = s.high!;
    if (!v.duel) at[v.scene] ??= s;
    else if (!v.duel.turn) at[v.scene + "First"] ??= s;
  });
}, 60000);

function act(s: State, ...moves: string[]) {
  for (const action of moves) {
    const step = s.qiJourney.volume!.step;
    const next = dispatch(s, { type: "volume", action, step, id: "weave-" + step });
    if (next === s || !validState(next)) throw Error(action + " " + s.high!.scene);
    s = migrateSave(JSON.parse(JSON.stringify(next)))!;
  }
  return s;
}

function solve(s: State) {
  const draft = act(s, "study");
  const sequence = solutions(draft.high!.drafts!.at(-1)!)[0]!;
  return act(draft, ...sequence.map(index => "set" + index), "verify");
}

it("错峰拓片与内印合一才认首招，取拓和重访不会叠加", () => {
  const start = act(at.gate!, "paths");
  expect(highView(start).list.find(a => a.id === "visit-skyWall")!.months).toBeLessThanOrEqual(3);
  const outer = act(start, "visit-skyWall", "sideRoom", "artPass", "sign2");
  expect(weaveStudy(outer).months).toBe(0);
  const inner = solve(outer);
  expect(weaveStudy(inner).months).toBe(12);
  const back = act(inner, "back", "paths", "visit-skyWall");
  expect(weaveStudy(back).months).toBe(12);
  const fight = act(back, "bone");
  expect(keeperLegacy(fight, 2)).toBeUndefined();
  expect(act(fight, "strike").qiJourney.volume!.last).toContain("本命合纹");
  const current = structuredClone(fight);
  const won = { seed: 0, moves: [], result: "won" as const };
  current.qiJourney.volume!.shallows = { well: won, pool: won, shell: won };
  expect(keeperLegacy(current, 2)).toBeUndefined();
  current.qiJourney.volume!.shallows.stele = won;
  expect(keeperLegacy(current, 2)?.name).toBe("回潮破阵");
  expect(keeperLegacy(current, 3)).toBeUndefined();
});

it("强攻三关各蓄两合雷，第三合只发一次，循隙或缺一物不能借雷", () => {
  for (const [key, name] of [["split","奔雷裂界"],["protect","震雷护婴"],["mark","落雷定星"]] as const) {
    const s = structuredClone(at[key + "First"]!);
    const v = s.high!;
    v.puzzleOffset ??= 0;
    v.marks = v.marks.filter(m => m !== "slowSky" && m !== "rushSky");
    v.marks.push("sky-skyWall", "unsealed-skyWall", "sky-thunderWell", "unsealed-thunderWell", "slowSky");
    expect(gateLegacy(s, key, 2)).toBeUndefined();
    v.marks.pop();
    v.marks.push("rushSky");
    for (const missing of ["sky-skyWall", "sky-thunderWell"]) {
      const one = structuredClone(s);
      one.high!.marks = v.marks.filter(m => m !== missing);
      expect(gateLegacy(one, key, 2)).toBeUndefined();
    }
    expect(gateLegacy(s, key, 3)).toBeUndefined();
    const first = act(s, key === "mark" ? v.duel!.roll < 50 ? "gatherFlow" : "ventFlow" : "guard");
    const third = act(first, key === "mark" ? wardSide(first.high!.duel!.roll) : "guard");
    const plain = structuredClone(third);
    plain.high!.marks = plain.high!.marks.filter(m => m !== "sky-thunderWell");
    const a = act(plain, "strike");
    const b = act(third, "strike");
    expect(b.qiJourney.volume!.last).toContain(name);
    // A lethal exchange clears the duel on either side of this comparison.
    const damage = (x: State) => Number(/破敌 (\d+)/.exec(x.qiJourney.volume!.last)?.[1]);
    expect(damage(b)).toBeGreaterThan(damage(a));
    expect(act(third, "strike")).toEqual(b);
  }
});

it("三重内印未破尽不计入长关，破尽后普通与快速闭关都可借力", () => {
  const start = at.keys!;
  let s = act(start, "paths", "visit-heavenScale", "sideRoom", "artPass");
  s = solve(solve(s));
  expect(weaveStudy(s).months).toBe(0);
  s = solve(s);
  expect(weaveStudy(s).months).toBe(12);
  const n = act(s, "back");
  for (const id of ["ordinary", "quick"] as const)
    expect(retreatTerms(start, 1199)[id] - retreatTerms(n, 1199)[id]).toBe(12);
});

it("同敌同招，界骨和倒星分别破壁、照影，源水令护婴续气", () => {
  for (const [key, site, label] of [
    ["split", "skyWall", "界骨开锋"],
    ["protect", "headwater", "源水续脉"],
    ["mark", "starSea", "倒星照影"],
  ]) {
    const base = at[key + "First"]!;
    const copy = structuredClone(base);
    copy.high!.puzzleOffset ??= 0;
    copy.high!.marks.push("unsealed-" + site, "sky-" + site);
    const before = act(base, "strike"), after = act(copy, "strike");
    expect(after.qiJourney.volume!.last).toContain(label);
    expect(after.high!.duel!.enemy).toBeLessThan(before.high!.duel!.enemy);
    expect(after.high!.duel!.hp).toBeGreaterThanOrEqual(before.high!.duel!.hp);
    expect(gateLegacy(copy, key!, 1)?.name).toBe(label);
    expect(gateLegacy(copy, key!, 2)).toBeUndefined();
  }
});
