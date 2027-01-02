import { beforeInsights } from "./before-atlas";
import { historyRows } from "../src/wayfaring/chart";
import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { run } from "../docs/verification/high-1229/play";
import { highView } from "../src/high-realms/rules";
import { solutions } from "../docs/verification/paths-1229/solve";
import { cutOff } from "../src/high-realms/competition";
import { retreatTerms } from "../src/high-realms/retreat";
import { blossom, canGraft } from "../src/high-realms/orchard";

const at: Record<string, State> = {};
beforeAll(() => {
  run("blade", 31897, "late", (s) => {
    const v = s.high!;
    if (!v.duel) at[v.scene] ??= s;
    else if (v.scene === "protect" && !v.duel.turn) at.protectFirst ??= s;
  });
});
function one(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { step, id: "explore-" + step, action, type: "volume" });
}
function act(s: State, ...actions: string[]) {
  for (const a of actions) {
    const t = one(s, a);
    if (t === s || !validState(t))
      throw Error(
        [
          a,
          s.high!.scene,
          s.high!.trip?.place,
          t === s ? "blocked" : "invalid",
          highView(s).list.map((x) => x.id + x.blocked),
        ].join("/"),
      );
    s = migrateSave(JSON.parse(JSON.stringify(t)))!;
  }
  return s;
}
function solve(s: State) {
  const a = act(s, "study");
  const b = act(
    a,
    ...solutions(a.high!.drafts!.at(-1)!)[0]!.map((i) => "set" + i),
  );
  return highView(b).list.find((x) => x.id === "verify")!.blocked
    ? act(b, "fund", "verify")
    : act(b, "verify");
}
function garden(s: State, k = "pear") {
  const a = act(s, "paths", "visit-" + k, "inspect", "measure");
  return solve(act(a, "try" + a.high!.trip!.side));
}
it("看图不惊动追兵，勘悬海会让回星墟先失拓，正路仍可解阵", () => {
  const p = act(at.gate!, "paths", "back", "paths");
  expect(p.month).toBe(at.gate!.month);
  expect(p.high!.routes?.starSea).toBeUndefined();
  const a = act(p, "scout-starSea");
  expect(a.qiJourney.volume!.last).toContain("抵达时余 2 月");
  expect(cutOff(a, "starRuins", 11)).toBe(p.month + 6);
  const b = act(a, "back", "work36", "paths", "visit-starRuins", "sideRoom");
  expect(one(b, "artPass")).toBe(b);
  const c = act(b, "readAsh", "study");
  expect(c.high!.routes!.starRuins!.path).toBe("late");
  expect(c.high!.drafts!.at(-1)!.hint).toBe(false);
});
it("御器各有所用，需一月，旧炉牌与听松能在断索下即时辨痕", () => {
  const p = act(at.gate!, "paths");
  const a = act(p, "visit-starSea", "sideRoom");
  expect(one(a, "artPass")).toBe(a);
  expect(act(a, "relicPass").month).toBe(a.month + 1);
  const b = act(p, "visit-heavenScale", "sideRoom");
  expect(one(b, "relicPass")).toBe(b);
  for (const way of ["oldPass", "artPass"])
    expect(act(b, way).month).toBe(b.month);
});
it("金丹勘路能换来手拓所需的一月，未勘直往只能另寻办法", () => {
  const a = act(at.seals!, "work4", "paths");
  const b = act(a, "visit-palace", "sideRoom", "slowPass");
  expect(b.high!.routes!.palace!.path).toBe("late");
  const c = act(a, "scout-palace", "visit-palace", "sideRoom", "slowPass");
  expect(c.high!.routes!.palace!.path).toBe("solo");
});
it("v190已经约好的期限不缩短，拒收伪造或未来的争拓时间", () => {
  const s = act(at.gate!, "paths", "scout-starSea");
  const old = { ...beforeInsights(s), version: 190 };
  expect(() => migrateSave(old)).toThrow();
  for (const route of Object.values(old.high!.routes!)) delete route!.race;
  const n = migrateSave(old)!;
  expect(cutOff(n, "starSea", 8)).toBe(s.month + 8);
  expect(
    act(n, "visit-starSea", "sideRoom", "slowPass").high!.routes!.starSea!.path,
  ).toBe("solo");
  s.high!.routes!.starSea!.race = s.month + 1;
  expect(validState(s)).toBe(false);
});
it("初探只借一春，下一次闭关不再减时，未印证不能接枝", () => {
  const a = at.middle!,
    b = garden(a);
  expect(b.month - a.month).toBe(11);
  expect(retreatTerms(a, 599).ordinary - retreatTerms(b, 599).ordinary).toBe(
    12,
  );
  expect(canGraft(b)).toBe(false);
  const c = act(b, "grow");
  expect(blossom(c)).toBe(0);
  expect(c.qiJourney.volume!.last).toContain("梨枝");
  c.high!.marks.push("graftHome");
  expect(validState(c)).toBe(false);
});
it("倒影峰绕敌取倒星，回园可暂缓，接枝互斥且不叠加首春", () => {
  const pear = garden(at.middle!);
  const snow = garden(pear, "snow");
  const s = act(
    solve(act(snow, "paths", "visit-starSea", "sign2", "sign1")),
    "usePeak",
  );
  expect(canGraft(s)).toBe(true);
  const a = act(s, "paths", "visit-pear");
  expect(canGraft(act(a, "back"))).toBe(true);
  const b = act(a, "graftSpring");
  expect(b.month - s.month).toBe(9);
  expect(blossom(b)).toBe(12);
  expect(blossom(act(b, "grow"))).toBe(9);
  const c = act(a, "graftHome");
  expect(canGraft(c)).toBe(false);
  expect(blossom(act(c, "grow"))).toBe(0);
  const later = structuredClone(c);
  later.month += 1200;
  const history = historyRows(later).find((x) => x.id === "pear")!;
  expect(history.detail).toContain("花开过百回");
  expect(history.detail).toContain("挡雷还锋");
  c.high!.marks.push("graftSpring");
  expect(validState(c)).toBe(false);
});
it("同一护婴敌招，留乡的梨花只替首合挡雷", () => {
  const s = at.protectFirst!,
    n = structuredClone(s);
  n.high!.marks.push(
    "lesson-pear",
    "sky-starSea",
    "graftHome",
    "unsealed-pear",
    "unsealed-starSea",
  );
  n.high!.puzzleOffset ??= 0;
  const log = (a: State) => a.qiJourney.volume!.last;
  const a = act(s, "strike"),
    b = act(n, "strike");
  const damage = (s: State) => Number(log(s).match(/承伤 (\d+)/)?.[1]);
  expect(log(b)).toContain("故乡梨花挡雷");
  expect(damage(b)).toBeLessThanOrEqual(damage(a));
  expect(b.high!.duel!.enemy).toBeLessThan(a.high!.duel!.enemy);
  expect(log(act(b, "strike"))).not.toContain("故乡梨花挡雷");
});
it("强攻界壁后，界骨与雷脊合用才能把反震导回敌身", () => {
  const s = structuredClone(at.protectFirst!);
  s.high!.marks = s.high!.marks.filter(
    (x) => x !== "slowSky" && x !== "rushSky",
  );
  s.high!.marks.push("rushSky", "sky-skyWall", "unsealed-skyWall");
  s.high!.puzzleOffset ??= 0;
  const a = act(s, "strike");
  expect(a.qiJourney.volume!.last).toContain("界壁反震");
  s.high!.marks.push("sky-thunderWell", "unsealed-thunderWell");
  const b = act(s, "strike");
  expect(b.qiJourney.volume!.last).toContain("界骨引雷反击");
  expect(b.qiJourney.volume!.last).not.toContain("界壁反震");
  expect(b.high!.duel!.enemy).toBeLessThan(a.high!.duel!.enemy);
});
