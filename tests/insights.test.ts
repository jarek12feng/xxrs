import { compareForms } from "../src/insights/bearings";
import { rideWave } from "../src/combat";
import { pivot, signatureHint } from "../src/insights/turning";
import {
  foundationEcho,
  response,
  weakness,
  threat,
  resonance,
} from "../src/insights/encounter";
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
import { inner, leadText, missed, trailNotes } from "../src/insights/trail";
import {
  formPlan,
  guide,
  battleHint,
  poised,
  posture,
  trigger,
  vesselName,
  strengths,
} from "../src/insights/combat";
import { affinity, affinityHint } from "../src/insights/affinity";
import { offering } from "../src/insights/treasures";
import {
  secretBeat,
  breakWard,
  trialBeat,
  returningWave,
  settleWave,
} from "../src/combat";

const at: Record<string, State> = {};
beforeAll(() => {
  run("blade", 99211, "late", (s) => {
    const h = s.high!;
    if (!h.duel) at[h.scene] ??= s;
    else if (!h.duel.turn) at["fight-" + h.duel.source] ??= s;
  }, { imprint: ["temper", "keep"], test: ["home-forgeEcho","test"] }, (s,p) => !p.v.duel && p.v.scene === "imprint" && s.stones<15500 ? "work36" : undefined);
  for (const s of Object.values(at)) delete s.qiJourney.volume!.mantra;
  if (!at.gate!.treasures.artifacts.includes("tideSeal")) at.gate = play(at.gate!, "geartideSeal");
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
  // A v193 save at the gate predates the homeward itinerary. Migration
  // marks the road complete without inventing gifts or answers.
  expect(s).toEqual({
    ...original,
    high: { ...original.high, homeward: { settled: true } },
  });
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
  const before = JSON.stringify(b);
  const pair = compareForms(b, "seal", { id: "split", name: "裂界关", kind: "array" });
  expect(pair?.lines.map(l => l.key)).toEqual(["pearl","seal"]);
  expect(pair?.move).toBeTruthy();
  expect(pair?.lines[0].effect).not.toEqual(pair?.lines[1].effect);
  expect(JSON.stringify(b)).toBe(before);
  expect(b.qiJourney.volume!.mantra).toBe("pearl");
  expect(play(b, "insight-off").qiJourney.volume!.mantra).toBeUndefined();
  for (const v of [
    at.storm1!,
    at["fight-seals"]!,
    play(s, "paths", "visit-starRuins", "sideRoom"),
  ])
    expect(act(v, "insight-seal")).toBe(v);
  const d = { turn: 1, hp: 30, maxHp: 60, enemy: 30, maxEnemy: 80 };
  expect(formPlan(a, d, "strike")!("guard").resolve(false)).toBeUndefined();
  expect(formPlan(a, d, "guard")!("guard").resolve(true)).toBeUndefined();
  expect(formPlan(a, d, "strike")!("guard").resolve(true)?.note).toContain(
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
  const hit = (s: State) => formPlan(s, d, "strike")!("guard").resolve(true)!;
  expect(hit(a).damage!).toBeGreaterThan(hit(off).damage!);
  const beat = secretBeat(2, "jade", 1)!;
  expect(beat.answer).toBe("guard");
  expect(breakWard(beat, 2, "strike", "guard")!.incoming!).toBeLessThan(
    breakWard(beat, 2, "guard", "guard")!.incoming!,
  );
  expect(breakWard(beat, 2, "guard", "strike")!.incoming!).toBeGreaterThan(0);
});

it("砚灵同种子同对手，镇海叠印起手封招，攻后转守破招时再发力，连攻受反震", () => {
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
  expect(ready.high!.duel!.roll).toBe(bare.high!.duel!.roll);
  expect(ready.high!.duel!.enemy).toBeLessThan(bare.high!.duel!.enemy);
  expect(ready.qiJourney.volume!.last).toContain("镇海叠印·封招");
  expect(act(ready, "insight-off")).toBe(ready);
  const left = ready.high!.duel!.roll % 2 === 0;
  const success = play(ready, left ? "traceLeft" : "traceRight");
  const failure = play(ready, left ? "traceRight" : "traceLeft");
  expect(success.seed).toBe(failure.seed);
  expect(success.high!.duel!.enemy).toBeLessThan(failure.high!.duel!.enemy);
  expect(success.qiJourney.volume!.last).toContain("墨峰·借势反震");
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

it("一处一景。初见异象、查图、摸机关、取拓不会互相越过", () => {
  const gate = at.gate!;
  for (const k of Object.keys(chambers)) {
    expect(leadText(gate, k), k).toContain(traces[k]!.sign);
    expect(leadText(gate, inner[k as keyof typeof inner])).toBe(
      leadText(gate, k),
    );
  }
  const scouted = play(gate, "paths", "scout-skyWall");
  expect(leadText(scouted, "skyWall")).toBe(traces.skyWall!.source);
  const room = play(scouted, "visit-skyWall", "sideRoom");
  expect(leadText(room, "skyWall")).toBe(traces.skyWall!.find);
  const right = room.high!.trip!.side ? "touchRight" : "touchLeft";
  const wrong = play(room, right === "touchRight" ? "touchLeft" : "touchRight");
  expect(wrong.month).toBe(room.month + 1);
  expect(learned(wrong, "skyWall")).toBe(false);
  expect(wrong.high!.trip!.detour).toBeUndefined();
  const won = play(room, right);
  expect(won.month).toBe(wrong.month);
  expect(won.seed).toBe(wrong.seed);
  expect(learned(won, "skyWall")).toBe(true);
  expect(learned(won, "bone")).toBe(false);
  const next = play(won, "back", "paths", "visit-thunderWell", "sideRoom");
  expect(next.month - won.month).toBe(2);
  expect(learned(play(next, "oldPass"), "thunderWell")).toBe(true);
});
it("初试四阵与元婴两战，照兆蓄势有代价也有回报", () => {
  for (const [realm, key] of [
    [0, "idol"],
    [0, "lord"],
    [1, "trial"],
    [1, "pulse"],
    [3, "fourth"],
    [3, "domain"],
  ] as const) {
    const first = secretBeat(realm, key, 0)!;
    const next = secretBeat(realm, key, 1)!;
    expect(first.clue).toContain(next.sequence);
    expect(breakWard(first, realm, "", first.prepare)!.incoming!).toBeLessThan(
      0,
    );
    const combo = breakWard(next, realm, first.prepare, next.answer)!;
    const late = breakWard(next, realm, next.answer, next.answer)!;
    expect(combo.incoming!).toBeLessThan(0);
    expect(late.incoming!).toBeGreaterThan(0);
    expect(combo.damage!).toBeGreaterThan(late.damage!);
    expect(secretBeat(realm, key, 2)).toBeUndefined();
  }
});
it("每式都存在合法出招时机，每件相合器物至少有一式能引动器法", () => {
  // Timing only. No fabricated proof or forged save enters dispatch.
  const s = structuredClone(at.gate!);
  const tools = new Set<string>();
  const active = new Set<string>();
  for (const [key, form] of Object.entries(lessons)) {
    s.qiJourney.volume!.mantra = key;
    tools.add(form.tool);
    expect(posture(key)).toBeTruthy();
    expect(affinityHint(form.tool)).toBeTruthy();
    let ready = false;
    for (const turn of [0, 1, 2]) {
      for (const prev of turn ? ["strike", "guard", "discern"] : [""]) {
        const d = {
          turn,
          hp: turn ? 35 : 100,
          maxHp: 100,
          enemy: turn ? 50 : 100,
          maxEnemy: 100,
        };
        if (poised(s, d, prev, form.move) !== key) continue;
        ready = true;
        if (
          affinity(
            form.tool,
            turn,
            prev,
            form.move,
            1 - d.hp / 100,
            d.enemy / 100,
          )
        )
          active.add(form.tool);
      }
    }
    expect(ready, key).toBe(true);
  }
  expect(active).toEqual(tools);
});

it("每一式都能在原时机之外引式，换招须破敌，御器后能接三门功法", () => {
  // Isolate the exchange rules from acquisition. No synthetic proof is dispatched.
  const s = structuredClone(at.gate!);
  const d = { turn: 4, hp: 70, maxHp: 100, enemy: 80, maxEnemy: 100 };
  for (const [k, a] of Object.entries(lessons)) {
    const original = a.proof;
    try {
      a.proof = () => true;
      s.qiJourney.volume!.mantra = k;
      const reply = a.move === "guard" ? "strike" : "guard";
      expect(poised(s, d, a.move, reply)).toBeUndefined();
      const option = formPlan(s, d, a.move)!(reply);
      expect(option.hint, k).toBeTruthy();
      expect(option.resolve(false), k).toBeUndefined();
      const hit = option.resolve(true)!;
      expect(hit.note, k).toContain(a.name);
      expect([hit.damage, hit.incoming, hit.recovery].some(Boolean), k).toBe(
        true,
      );
      for (const main of ["blade", "spring", "breath"]) {
        const route = guide(k, { main, method: null, pair: true, armed: true });
        expect(route.finish, k).toContain("→");
        expect(route.effect, k).toBeTruthy();
      }
    } finally {
      a.proof = original;
    }
  }
});

it("守后转攻，镇潮印能接听松追锋，收回或守中均不能冒用本门合击", () => {
  const s = play(at.gate!, "insight-seal");
  const d = { turn: 4, hp: 70, maxHp: 100, enemy: 80, maxEnemy: 100 };
  const turn = (s: State) => formPlan(s, d, "guard")!("strike");
  const stored = play(s, "geartideSeal");
  expect(battleHint(s, 4, "guard")).toContain("听松追锋");
  expect(turn(s).resolve(true)!.note).toContain("听松追锋");
  expect(turn(s).resolve(false)).toBeUndefined();
  expect(turn(stored).hint).toBe("转式");
  expect(turn(s).resolve(true)!.damage).toBeGreaterThan(
    turn(stored).resolve(true)!.damage!,
  );
  const spent = formPlan(s, { ...d, enemy: 30 }, "guard")!("strike").resolve(
    true,
  )!;
  expect(turn(s).resolve(true)!.note).toContain("镇浪");
  expect(spent.note).not.toContain("镇浪");
  expect(spent.incoming).toBeGreaterThan(turn(s).resolve(true)!.incoming!);
  const quiet = structuredClone(s);
  quiet.outerSea.method = "clear";
  expect(turn(quiet).hint).toBe("转式");
  expect(formPlan(quiet, d, "guard")!("discern").hint).toBe("守中回澜");
  quiet.conclave.method = "still";
  expect(turn(quiet).hint).toBe("转式");
  expect(formPlan(quiet, d, "guard")!("discern").hint).not.toBe("守中回澜");
});

it("错过原时机后仍能接辅修与传承，题签不泄露暗招，收式后不残留", () => {
  const s = play(at.gate!, "insight-seal", "geartideSeal");
  const d = { turn: 4, hp: 65, maxHp: 100, enemy: 75, maxEnemy: 100 };
  const options = formPlan(s, d, "guard")!;
  const basic = options("strike");
  const lineage = options("strike", "hallSword");
  expect(lineage.hint).toBe("贯通");
  expect(lineage.resolve(true)!.damage).toBeGreaterThan(
    basic.resolve(true)!.damage!,
  );
  expect(lineage.resolve(false)).toBeUndefined();
  expect(lineage.hint).toBe("贯通");
  const echo = structuredClone(s);
  echo.journey.support = "lantern";
  expect(formPlan(echo, d, "guard")!("discern", "nightSight").hint).toBe(
    "贯通",
  );
  expect(formPlan(s, d, "discern")!("strike").resolve(true)).toBeUndefined();
  expect(formPlan(s, { ...d, turn: 5 }, "discern")!("strike").hint).toBe(
    "转式",
  );
  expect(formPlan(play(s, "insight-off"), d, "guard")).toBeUndefined();
});

it("完整拆掉两段征兆，错过本式时机仍能借势，仓促硬挡和失守代价不同", () => {
  const s = play(at.gate!, "insight-seal", "geartideSeal");
  const d = { turn: 1, hp: 60, maxHp: 80, enemy: 55, maxEnemy: 80 };
  const prep = secretBeat(3, "threshold", 0)!;
  const beat = secretBeat(3, "threshold", 1)!;
  expect(breakWard(prep, 3, "", "discern", true)!.incoming).toBeLessThan(0);
  const reply = formPlan(s, d, "discern", beat)!("strike");
  expect(reply.resolve(true)!.note).toContain("镇海叠印·借势");
  expect(reply.resolve(false)).toBeUndefined();
  expect(
    formPlan(s, d, "strike", beat)!("strike").resolve(true),
  ).toBeUndefined();
  const clean = breakWard(beat, 3, "discern", "strike", true)!;
  const late = breakWard(beat, 3, "strike", "strike", true)!;
  const missed = breakWard(beat, 3, "strike", "guard", true)!;
  const braced = breakWard(beat, 3, "discern", "guard", true)!;
  expect(braced.incoming).toBeGreaterThan(0);
  expect(braced.incoming).toBeLessThan(missed.incoming!);
  expect(clean.incoming).toBeLessThan(0);
  expect(late.incoming).toBeGreaterThan(0);
  expect(missed.incoming).toBeGreaterThan(late.incoming!);
  expect(late.incoming).toBeGreaterThan(
    breakWard(beat, 3, "strike", "strike")!.incoming!,
  );
});

it("元婴两手失位只剩正招，第三合的余劲轮换，推演可减轻失手", () => {
  const s = play(at.gate!, "insight-seal");
  const d = { turn: 1, hp: 70, maxHp: 100, enemy: 80, maxEnemy: 100 };
  const beat = trialBeat("protect", 1)!;
  expect(formPlan(s, d, "guard")!("strike").hint).toBe("听松追锋");
  expect(
    formPlan(s, d, "guard", beat)!("strike").resolve(true),
  ).toBeUndefined();
  expect(
    formPlan(s, d, "strike", beat)!("guard").resolve(true)!.note,
  ).toContain("正招");
  const mark = trialBeat("mark", 1)!;
  expect(formPlan(s, d, "strike", mark)!("guard").hint).toBe("正招");
  expect(returningWave("storm3", 2)).toBeUndefined();
  for (const id of ["domain", "protect", "split", "testSky", "mark"]) {
    expect(returningWave(id, 1)).toBeUndefined();
    const waves = [2, 5, 8].map((turn) => returningWave(id, turn)!);
    expect(new Set(waves.map((x) => x.move)).size).toBe(3);
    for (const w of waves) {
      const miss = w.move === "guard" ? "strike" : "guard";
      const clean = settleWave(w, miss, w.move, 0);
      const repeat = settleWave(w, miss, miss, 0);
      const studied = settleWave(w, miss, miss, 2);
      expect(clean.phase === "exchange" && clean.incoming! < 0).toBe(true);
      expect(
        repeat.phase === "exchange" &&
          studied.phase === "exchange" &&
          repeat.incoming! > studied.incoming!,
      ).toBe(true);
    }
  }
});

it("四境所悟各能克制一类来势，借势各有实效，未携式不得借地势", () => {
  const s = at.gate!;
  const foes = ["crab", "mark", "domain", "protect", "bell"];
  expect(new Set(foes.flatMap((k) => weakness(threat(k)).gifts)).size).toBe(10);
  for (const k of Object.keys(lessons)) {
    const matches = foes
      .map((foe) => response(s, foe, "array", k))
      .filter((r) => r.counters);
    expect(matches, k).toHaveLength(1);
    const shift = {
      phase: "exchange" as const,
      damage: 0,
      incoming: 0,
      recovery: 0,
      note: "",
    };
    resonance(
      shift,
      matches[0]!,
      lessons[k]!.realm,
      { turn: 0, hp: 30, enemy: 45 },
      false,
      true,
      true,
    );
    expect(shift.damage - shift.incoming + shift.recovery, k).toBeGreaterThan(
      0,
    );
  }
  expect(pivot(s, "domain", "array", 2, "guard")).toBeUndefined();
});

it("完美叩关后不占携式，换招且确实破敌才应验，旧档不追授", () => {
  const s = structuredClone(at.gate!);
  s.qiJourney.volume!.flags.truePulse = true;
  s.second!.flags.trueCore = true;
  s.nascentSoul.failures = 0;
  for (const [turn, key] of [
    [1, "golden"],
    [2, "founding"],
    [3, "clearSky"],
  ] as const) {
    const d = { turn, hp: 60, maxHp: 80, enemy: 55 };
    const hit = foundationEcho(s, d, "guard", "strike", true)!;
    expect(hit.note).toContain(lessons[key]!.name);
    expect(hit.incoming).toBeLessThan(0);
    expect(foundationEcho(s, d, "strike", "strike", true)).toBeUndefined();
    expect(foundationEcho(s, d, "guard", "strike", false)).toBeUndefined();
  }
  expect(
    foundationEcho(
      beforeInsights(s),
      { turn: 2, hp: 60, enemy: 55 },
      "guard",
      "strike",
      true,
    ),
  ).toBeUndefined();
});

it("旁室阵势第二轮倒转，征兆、蓄势和实际反噬相符", () => {
  for (const key of [
    "jade",
    "sky",
    "etch",
    "disk",
    "twin",
    "frost",
    "jadeGuard",
    "inverted",
    "bone",
    "spine",
    "threshold",
    "joinGuard",
    "soloGuard",
  ]) {
    const first = secretBeat(3, key, 0)!;
    const sign = secretBeat(3, key, 3)!;
    const hit = secretBeat(3, key, 4)!;
    expect(sign.prepare).toBe(first.answer);
    expect(sign.sequence).toBe(hit.sequence);
    expect(hit.answer).toBe(first.prepare);
    expect(
      breakWard(hit, 3, sign.prepare, hit.answer, true)!.incoming,
    ).toBeLessThan(0);
    expect(
      breakWard(hit, 3, first.prepare, first.answer, true)!.incoming,
    ).toBeGreaterThan(50);
    expect(secretBeat(3, key, 6)).toEqual(first);
  }
});

it("界关余劲能借不能囤，主修和灵宝各有取舍，实战只在该合开放", () => {
  expect(secretBeat(3, "domain", 3)!.prepare).toBe("guard");
  expect(secretBeat(3, "domain", 4)!.answer).toBe("strike");
  const wave = returningWave("domain", 2)!;
  const gamble = rideWave(wave, "blade", null, "guard");
  expect(gamble.exchange.incoming).toBeGreaterThan(0);
  expect(
    rideWave(wave, "spring", null, "strike").exchange.recovery,
  ).toBeGreaterThan(0);
  expect(
    rideWave(wave, "breath", null, "guard").exchange.incoming,
  ).toBeLessThan(0);
  expect(rideWave(wave, "blade", "jade", "guard")).toEqual(gamble);
  expect(rideWave(wave, "blade", "jade", "strike").name).toContain("镇岸");
  expect(rideWave(wave, "blade", "sky", "guard").name).toContain("穿潮");
  const start = at["fight-domain"]!;
  expect(act(start, "rideWave")).toBe(start);
  const turn = play(start, "strike", "guard");
  const option = highView(turn).list.find((a) => a.id === "rideWave")!;
  const next = play(turn, "rideWave");
  expect(next.qiJourney.volume!.last).toContain(option.text);
  expect(act(next, "rideWave")).toBe(next);
});

it("珍器转招须合参、御器并在第三合换手，卸下时不再有专招", () => {
  const s = structuredClone(at.gate!);
  s.qiJourney.volume!.mantra = "clearSky";
  s.nascentSoul.failures = 0;
  s.treasures.ascendant = { ...s.treasures.ascendant!, active: "sky" };
  expect(signatureHint("sky")).toContain("破隙遁星");
  expect(pivot(s, "protect", "array", 2, "guard")?.name).toBe("破隙遁星");
  expect(pivot(s, "protect", "array", 1, "guard")).toBeUndefined();
  expect(pivot(s, "protect", "array", 2, "strike")).toBeUndefined();
  s.treasures.ascendant.active = "jade";
  expect(pivot(s, "protect", "array", 2, "guard")).toBeUndefined();
});

it("试法阵单招可使分念开匣，接对两手才有就地破法和照影", () => {
  const s = structuredClone(at.gate!);
  s.realm = 1;
  s.qiJourney.volume!.mantra = "ring";
  const d = { turn: 1, hp: 50, maxHp: 60, enemy: 80, maxEnemy: 100 };
  const beat = secretBeat(1, "trial", 1)!;
  const answer = (previous: string) =>
    formPlan(s, d, previous, beat, "trial", "array")!(beat.answer).resolve(
      true,
    )!;
  const late = answer("guard");
  const ready = answer(beat.prepare);
  expect(late.note).toContain("分念开匣");
  expect(late.note).not.toContain("就地破法");
  expect(ready.note).toContain("就地破法·照影");
  expect(ready.damage).toBeGreaterThan(late.damage!);
  expect(ready.incoming).toBeLessThan(late.incoming!);
});
