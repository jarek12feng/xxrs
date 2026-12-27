import { readFoundationRows } from "../tools/foundation-route-update";
import { beforeCrossing } from "./legacy-world";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type State,
} from "../src/core";
import { type Step, tell } from "../src/retreat-rift/encounter";
import { forkedStorm, waveCut } from "../src/retreat-rift/forked-storm";
import { resume } from "../src/retreat-rift/rules";
import { lastExchange } from "../src/retreat-rift/review";
import { retreatPause } from "../src/timeline/retreat-pauses";
import { retreatNews } from "../src/timeline/retreat-years";
import { tidePause } from "../src/tide-survey/retreat";

function checkpoint(main: "blade" | "breath", count: number) {
  let s =
    main === "blade"
      ? createGame("沈行舟", "sword", 127, "perceptive", "male")
      : createGame("江望舒", "wood", 541, "insightful", "male");
  for (const {intent,id} of readFoundationRows(readFileSync(
    "docs/verification/five-life-1224/" + main + "/play.jsonl",
    "utf8",
  )
    .trim()
    .split("\n")
    .slice(0, count).map(line=>JSON.parse(line)))) {
    s = dispatch(s, { ...intent, id });
  }
  expect(validState(s)).toBe(true);
  return s;
}

function play(s: State, ...steps: (Step | "take")[]) {
  for (const step of steps) {
    const index = resume(s)!.active?.path.length ?? 0;
    const next = dispatch(s, {
      type: "rift",
      action: { step, index },
      id: "storm-" + index,
    });
    expect(next).not.toBe(s);
    expect(validState(next)).toBe(true);
    s = next;
  }
  return s;
}
const run = (s: State) => resume(s)!.run;

it("双雷看石缝，炼化所得可护一次误判，同档复盘不另抽签", () => {
  const s = play(
    checkpoint("blade", 643),
    "guard",
    "swordRush",
    "deeper",
    "strike",
    "discern",
    "swordRush",
  );
  const open = play(s, "deeper", "discern");
  const shield = play(s, "restore", "discern");
  const fork = forkedStorm(run(open));
  expect(fork).toMatchObject({ right: false, move: "strike" });
  expect(forkedStorm(run(shield))).toEqual(fork);
  const lost = play(open, "discern");
  const saved = play(shield, "discern");
  expect(run(saved).stoneWard).toBe(false);
  expect(run(saved).line).toContain("石衣挡雷");
  expect(run(lost).line).toContain("误接虚雷");
  expect(run(open).battle.hp - run(lost).battle.hp).toBeGreaterThan(
    run(shield).battle.hp - run(saved).battle.hp,
  );
  const correct = play(migrateSave(JSON.parse(JSON.stringify(open))), "strike");
  expect(run(correct).line).toContain("破双雷");
  expect(lastExchange(lost)?.compare("strike")?.battle).toEqual(
    run(correct).battle,
  );
  expect(correct.seed).toBe(s.seed);
  expect(correct.month).toBe(s.month);
});

it("归元留息跨重，可截双雷或留待穿影，旧档在途仍按原招", () => {
  const s = play(
    checkpoint("breath", 604),
    "discern",
    "strike",
    "deeper",
    "strike",
    "guard",
  );
  expect(run(s).heldBreath).toBe(true);
  const preDuel = beforeCrossing(s);
  expect(() => migrateSave({ ...preDuel, version: 139 })).toThrow();
  const old = migrateSave({
    ...preDuel,
    version: 139,
    rift: { ...s.rift, rules: 4 },
  });
  expect(run(old).heldBreath).toBe(false);
  expect(
    forkedStorm(run(play(old, "strike", "deeper", "strike"))),
  ).toBeUndefined();
  const held = play(
    migrateSave(JSON.parse(JSON.stringify(s))),
    "strike",
    "deeper",
    "strike",
  );
  expect(waveCut(run(held))).toBe(true);
  expect(tell(run(held))).toBe("guard");
  const cut = play(held, "qiWave");
  expect(run(cut).line).toContain("一刃断双雷");
  expect(run(cut).heldBreath).toBe(false);
  const later = play(held, "guard");
  expect(run(later).heldBreath).toBe(true);
  const pierce = run(play(later, "qiWave"));
  expect(pierce.line).toContain("留息穿影");
  expect(pierce.outcome).toBe("win");
  expect(pierce.heldBreath).toBe(false);
});

it("古渡清修可同月迎潮和收讯，续修只列时限内的下一封，提前看不推进年月", () => {
  const s = checkpoint("blade", 388),
    before = structuredClone(s);
  expect(retreatPause(s, 106)).toBeUndefined();
  expect(retreatPause(s, 120)).toEqual({
    source: "郁青",
    months: 106,
    gain: 48,
  });
  expect(tidePause(s, 120)).toMatchObject({ kind: "wait", months: 106 });
  expect(s).toEqual(before);
  const next = dispatch(s, {
    type: "advance",
    activity: "cultivate",
    months: 106,
    id: "tide",
  });
  expect(next.month).toBe(s.month + 106);
  expect(retreatNews(next, 106).some((n) => n.person === "郁青")).toBe(true);
  expect(retreatPause(next, 120)).toEqual({
    source: "陆迟",
    months: 84,
    gain: 38,
  });
  const last = dispatch(next, {
    type: "advance",
    activity: "cultivate",
    months: 84,
    id: "news",
  });
  expect(retreatNews(last, 84).some((n) => n.person === "陆迟")).toBe(true);
  expect(retreatNews(last, 84).some((n) => n.person === "郁青")).toBe(false);
});

it("逆炼须看全图，漏窍即败，通窍后收功方能留下分神照劫", () => {
  const s = play(
    checkpoint("blade", 643),
    "guard",
    "swordRush",
    "deeper",
    "strike",
    "discern",
    "swordRush",
  );
  const preDuel = beforeCrossing(s);
  const at = play(migrateSave({...preDuel,version:143,rift:{...s.rift,rules:6}}), "temper");
  expect(migrateSave(JSON.parse(JSON.stringify(at)))).toEqual(at);
  const lost = play(at, "discern", "strike", "discern", "strike");
  expect(lost.rift?.phase).toBe("lost");
  expect(lost.injury).toBe(s.injury + 1);
  expect(lost.riftSeals).toBeUndefined();
  const won = play(at, "sealAnchor", "strike", "discern", "swordRush");
  expect(run(won).crucible?.opened.length).toBe(3);
  expect(won.riftSeals).toBeUndefined();
  const done = play(won, "take");
  expect(done.riftSeals).toEqual([3]);
  expect(done.seed).toBe(s.seed);
  expect(done.month).toBe(s.month);
  expect(validState({ ...done, riftSeals: [3, 3] })).toBe(false);
  expect(validState({ ...at, riftSeals: [3] })).toBe(false);
  expect(migrateSave({ ...preDuel, rift:{...s.rift,rules:5}, version: 140 }).riftSeals).toBeUndefined();
  expect(() => migrateSave({ ...at, rift:{...at.rift,rules:5}, version: 140 })).toThrow();
});

it("隔空论道须逢本人来讯，换式无叠加，首合护脉与连破借锋分别生效", () => {
  const start = checkpoint("blade", 388);
  const wait = (s: State, months: number) =>
    dispatch(s, {
      type: "advance",
      activity: "cultivate",
      months,
      id: "wait" + months,
    });
  const s = wait(start, 106);
  const cut = {
    type: "resonate",
    id: "draw",
    at: 1440,
    person: "郁青",
    choice: "cut",
  } as const;
  expect(dispatch(start, cut)).toBe(start);
  expect(dispatch(s, { ...cut, person: "陆迟" })).toBe(s);
  const a = dispatch(s, cut),
    b = dispatch(s, { ...cut, choice: "brace" });
  expect(a.month).toBe(s.month);
  expect(b.seed).toBe(s.seed);
  expect(dispatch(a, { ...cut, id: "repeat", choice: "brace" })).toBe(a);
  const first = play(a, "discern"),
    defended = play(b, "discern");
  expect(run(defended).battle.hp).toBeGreaterThan(run(first).battle.hp);
  expect(run(play(first, "strike")).line).toContain("郁青·借锋");
  expect(run(play(defended, "strike")).line).not.toContain("借锋");
  expect(dispatch(play(s, "discern"), cut).resonance).toBeUndefined();
  const late = wait(s, 12);
  expect(dispatch(late, cut)).toBe(late);
  const other = dispatch(wait(a, 84), {
    ...cut,
    id: "lu",
    at: 1524,
    person: "陆迟",
    choice: "brace",
  });
  expect(other.resonance).toEqual({
    at: 1524,
    person: "陆迟",
    choice: "brace",
  });
  expect(migrateSave(JSON.parse(JSON.stringify(other)))).toEqual(other);
  expect(
    validState({
      ...other,
      resonance: { ...other.resonance!, person: "郁青" },
    }),
  ).toBe(false);
});

it("同样的守势，郁青首合护脉，温蘅等气势受损才行针。旧档战中不切换规则",()=>{
  const s = checkpoint("blade",643);
  const wen = {...s,resonance:{person:"温蘅",at:64*12,choice:"brace" as const}};
  const yu = {...s,resonance:{person:"郁青",at:120*12,choice:"brace" as const}};
  const now = beforeCrossing(play(wen,"guard"));
  expect(()=>migrateSave({...now,version:142})).toThrow();
  expect(run(now).usedTransmission).toBe(false);
  expect(run(play(yu,"guard")).line).toContain("郁青·护脉");
  expect(()=>migrateSave({...now,version:141})).toThrow();
  const old = structuredClone(now);
  if(old.rift?.phase!=="active") throw Error("缺少活动异象");
  old.rift.rules = 5;
  delete old.rift.personal;
  const loaded = migrateSave({...old,version:141});
  expect(run(loaded).line).toContain("温蘅·护脉");
  expect(run(migrateSave(structuredClone(loaded)))).toEqual(run(loaded));
});

it("逆炼三门手法各有时机，旧阵中途载入仍按旧法", async () => {
  const { temperBeat, temperExchange } = await import("../src/retreat-rift/tempering");
  const ready = beforeCrossing(play(checkpoint("blade",643),"guard","swordRush","deeper","strike","discern","swordRush"));
  const legacy = migrateSave({...ready,version:142,rift:{...ready.rift,rules:5}});
  const current = run(play(migrateSave({...ready,version:143,rift:{...ready.rift,rules:6}}), "temper"));
  expect(current.crucible?.form).toBe("blade");
  expect(run(play(legacy,"temper")).crucible?.form).toBeUndefined();
  const r = structuredClone(current);
  r.enemy.shift = 0;
  expect(temperBeat(r)).toMatchObject({direct:"strike",hidden:"discern",open:true});
  expect(temperExchange(r,"discern",false)).toMatchObject({opened:["discern","strike"],cost:20});
  r.crucible = {realm:3,opened:["guard"],form:"spring"};
  expect(temperExchange(r,"discern",false)).toMatchObject({opened:["guard","discern"],cost:0});
  expect(temperBeat(r,1)?.open).toBe(false);
  r.crucible = {realm:3,opened:["discern"],form:"breath"};
  expect(temperBeat(r,1)?.open).toBe(true);
});
