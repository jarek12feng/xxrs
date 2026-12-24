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
  for (const line of readFileSync(
    "docs/verification/five-life-1224/" + main + "/play.jsonl",
    "utf8",
  )
    .trim()
    .split("\n")
    .slice(0, count)) {
    const { intent, id } = JSON.parse(line);
    s = dispatch(s, { ...intent, id });
  }
  expect(validState(s)).toBe(true);
  return s;
}

function play(s: State, ...steps: Step[]) {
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
  expect(() => migrateSave({ ...s, version: 139 })).toThrow();
  const old = migrateSave({
    ...s,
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
