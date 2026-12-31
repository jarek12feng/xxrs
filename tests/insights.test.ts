import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { beforeInsights } from "./before-atlas";
import { run } from "../docs/verification/high-1229/play";
import { highView } from "../src/high-realms/rules";
import { solutions } from "../docs/verification/paths-1229/solve";
import { traces } from "../src/high-realms/expeditions";
import { borrowedWay } from "../src/high-realms/fieldcraft";
import { sites, type Site } from "../src/wayfaring/volume-atlas";
import { lessons, learned, chambers } from "../src/insights/lessons";
import { inner, missed, trailNotes } from "../src/insights/trail";
import {
  insightTurn,
  trigger,
  vesselName,
  strengths,
} from "../src/insights/combat";
import { offering } from "../src/insights/treasures";
import { secretBeat, breakWard } from "../src/combat";

const at: Record<string, State> = {};
beforeAll(() => {
  run("blade", 31897, "late", (s) => {
    const h = s.high!;
    if (!h.duel) at[h.scene] ??= s;
    else if (!h.duel.turn) at["fight-" + h.duel.source] ??= s;
  });
}, 20000);
function act(s: State, action: string, id?: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, {
    type: "volume",
    id: id ?? "insight-" + step,
    action,
    step,
  });
}
function play(s: State, ...steps: string[]) {
  for (const action of steps) {
    const next = act(s, action);
    expect(next, action).not.toBe(s);
    expect(validState(next), action).toBe(true);
    s = migrateSave(JSON.parse(JSON.stringify(next)));
  }
  return s;
}
it("山河图每一站都有可悟之法，旁室与传承各自认经历，合参有去处", () => {
  expect(Object.keys(chambers).sort()).toEqual(Object.keys(traces).sort());
  const all = Object.keys(lessons);
  expect(new Set(all.map((k) => lessons[k]!.name)).size).toBe(all.length);
  for (const k of all) {
    const a = lessons[k]!;
    expect(lessons[a.pair], k).toBeDefined();
    expect(a.pair).not.toBe(k);
    expect(trigger(k)).toBeTruthy();
    expect(vesselName(a.tool)).toBeTruthy();
  }
  for (const site of Object.keys(sites) as Site[]) {
    expect(
      trailNotes(at.gate!, site).length ||
        learned(at.gate!, site === "outer" ? "array" : site),
      site,
    ).toBeTruthy();
  }
  for (const [k, main] of Object.entries(inner)) {
    expect(lessons[main]!.site).toBe(lessons[k]!.site);
    expect(lessons[main]!.name).not.toBe(lessons[k]!.name);
  }
});
it("旧档只认实际带回的线索，不配招、不追认完美突破，拒收越版和未学的招式", () => {
  const original = beforeInsights(at.gate!);
  const old = { ...original, version: 193 };
  const s = migrateSave(old);
  expect(s).toEqual(original);
  expect(learned(s, "seal")).toBe(true);
  expect(learned(s, "founding")).toBe(false);
  expect(learned(s, "golden")).toBe(false);
  expect(s.qiJourney.volume!.mantra).toBeUndefined();
  for (const key of ["sky", "constructor", "__proto__", ""]) {
    expect(act(s, "insight-" + key)).toBe(s);
    const bad = structuredClone(s);
    bad.qiJourney.volume!.mantra = key;
    expect(validState(bad)).toBe(false);
  }
  expect(() =>
    migrateSave({ ...act(s, "insight-seal"), version: 193 }),
  ).toThrow();
});
it("携式不刷新世界，不能在交锋、渡雷、阵中临时改招，错过时机无所得", () => {
  const s = at.gate!;
  const a = act(s, "insight-seal", "one");
  expect(a).not.toBe(s);
  expect(a).toEqual(act(s, "insight-seal", "one"));
  expect([a.month, a.seed, a.stones, a.herbs, a.high]).toEqual([
    s.month,
    s.seed,
    s.stones,
    s.herbs,
    s.high,
  ]);
  expect(act(a, "insight-off", "one")).toBe(a);
  expect(act(a, "insight-seal")).toBe(a);
  const b = play(a, "insight-pearl");
  expect(b.qiJourney.volume!.mantra).toBe("pearl");
  expect(play(b, "insight-off").qiJourney.volume!.mantra).toBeUndefined();
  for (const v of [
    at.storm1!,
    at["fight-seals"]!,
    play(s, "paths", "visit-starRuins", "sideRoom"),
  ])
    expect(act(v, "insight-seal")).toBe(v);
  const d = { turn: 1, hp: 30, maxHp: 60, enemy: 30, maxEnemy: 80 };
  expect(insightTurn(a, d, "strike", "guard", false)).toBeUndefined();
  expect(insightTurn(a, d, "guard", "guard", true)).toBeUndefined();
  expect(insightTurn(a, d, "strike", "guard", true)?.note).toContain(
    "镇海叠印",
  );
});
it("实取拓片才可携式，旧秘境能当场解下一处，迟来只见白灰", () => {
  const s = at.gate!;
  const open = play(s, "paths", "visit-starRuins", "sideRoom");
  expect(learned(open, "starRuins")).toBe(false);
  const n = play(open, "artPass", "insight-starRuins");
  expect(learned(n, "plate")).toBe(false);
  expect(borrowedWay(n, "skyWall")).toContain("星纹");
  const b = play(n, "back", "paths", "visit-skyWall", "sideRoom");
  const c = play(b, "oldPass");
  expect(c.month).toBe(b.month);
  expect(learned(c, "skyWall")).toBe(true);
  const late = play(
    s,
    "paths",
    "scout-starSea",
    "back",
    "work36",
    "paths",
    "visit-starRuins",
    "sideRoom",
    "readAsh",
  );
  expect(missed(late, "starRuins")).toContain("拓片已失");
  expect(act(late, "insight-starRuins")).toBe(late);
});
it("同一砚池，缺少拓片或未御镇潮印均不折价；付费仍须战胜器灵", () => {
  let a = play(at.gate!, "work12", "work12", "paths", "visit-inkstone");
  expect(offering(a, "jade").price).toBe(32000);
  a = play(a, "sideRoom", "relicPass", "study");
  a = play(a, ...solutions(a.high!.drafts!.at(-1)!)[0]!.map((k) => "set" + k));
  if (highView(a).list.find((x) => x.id === "verify")!.blocked)
    a = play(a, "fund");
  a = play(a, "verify");
  expect(offering(a, "jade").price).toBe(19200);
  const off = structuredClone(a);
  off.treasures.artifacts = [];
  expect(offering(off, "jade").price).toBe(32000);
  const b = play(a, "prime");
  expect(a.stones - b.stones).toBe(19200);
  expect(learned(b, "jade")).toBe(false);
  expect(play(b, "jade").high!.duel!.source).toBe("jade");
});
it("同一场、同一招，御器与合参增力，失守、仓促和连招的结果各异", () => {
  const start = at.gate!;
  const a = play(start, "insight-seal");
  expect(strengths(a, "seal").armed).toBe(true);
  const off = structuredClone(a);
  off.treasures.artifacts = [];
  const d = { turn: 1, hp: 20, maxHp: 80, enemy: 50, maxEnemy: 100 };
  const hit = (s: State) => insightTurn(s, d, "strike", "guard", true)!;
  expect(hit(a).damage!).toBeGreaterThan(hit(off).damage!);
  const beat = secretBeat(2, "jade", 1)!;
  expect(beat.answer).toBe("guard");
  expect(breakWard(beat, 2, "strike", "guard")!.incoming!).toBeLessThan(
    breakWard(beat, 2, "guard", "guard")!.incoming!,
  );
  expect(breakWard(beat, 2, "guard", "strike")!.incoming!).toBeGreaterThan(0);
});

it("砚灵同种子同对手，镇海叠印只在攻后转守破招时兑现，连攻受反震", () => {
  let a = play(
    at.gate!,
    "work12",
    "work12",
    "work12",
    "paths",
    "scout-inkstone",
    "visit-inkstone",
    "sideRoom",
    "relicPass",
    "study",
  );
  a = play(a, ...solutions(a.high!.drafts!.at(-1)!)[0]!.map((k) => "set" + k));
  if (highView(a).list.find((x) => x.id === "verify")!.blocked)
    a = play(a, "fund");
  a = play(a, "verify");
  const bare = play(a, "prime", "jade", "strike");
  const ready = play(a, "insight-seal", "prime", "jade", "strike");
  expect(ready.seed).toBe(bare.seed);
  expect(ready.high!.duel).toEqual(bare.high!.duel);
  expect(act(ready, "insight-off")).toBe(ready);
  const struck = play(ready, "strike"),
    defended = play(ready, "guard");
  expect(struck.high!.duel!.hp).toBeLessThan(defended.high!.duel!.hp);
  expect(defended.high!.duel!.enemy).toBeLessThan(
    play(bare, "guard").high!.duel!.enemy,
  );
  expect(defended.qiJourney.volume!.last).toContain("镇海叠印");
  expect(struck.qiJourney.volume!.last).not.toContain("镇海叠印");
});
